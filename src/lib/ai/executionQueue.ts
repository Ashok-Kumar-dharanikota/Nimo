import type { AIJobPriority } from './types';

const PRIORITY_WEIGHT: Record<AIJobPriority, number> = {
  interactive: 0,
  normal: 1,
  background: 2,
};

export interface QueuedJob<T> {
  id: number;
  priority: AIJobPriority;
  retryOnPreempt: boolean;
  preempted: boolean;
  abortController: AbortController;
  onPreempt?: () => Promise<void> | void;
  run: (signal: AbortSignal) => Promise<T>;
  resolve: (value: T) => void;
  reject: (err: unknown) => void;
}

/**
 * Serializes AI jobs while allowing `interactive` user requests (Chat / Copilot)
 * to preempt running `background` jobs cleanly.
 */
export class PriorityExecutionQueue {
  private queue: QueuedJob<any>[] = [];
  private activeJob: QueuedJob<any> | null = null;
  private nextJobId = 1;
  private isDraining = false;

  public getActivePriority(): AIJobPriority | null {
    return this.activeJob?.priority ?? null;
  }

  public getPendingCount(): number {
    return this.queue.length;
  }

  public async interruptActiveInteractive(): Promise<void> {
    if (!this.activeJob) return;
    this.activeJob.abortController.abort();
    await this.activeJob.onPreempt?.();
  }

  public enqueue<T>(params: {
    priority: AIJobPriority;
    retryOnPreempt?: boolean;
    onPreempt?: () => Promise<void> | void;
    run: (signal: AbortSignal) => Promise<T>;
  }): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const job: QueuedJob<T> = {
        id: this.nextJobId++,
        priority: params.priority,
        retryOnPreempt: Boolean(params.retryOnPreempt),
        preempted: false,
        abortController: new AbortController(),
        onPreempt: params.onPreempt,
        run: params.run,
        resolve,
        reject,
      };

      this.insertSorted(job);

      if (
        this.activeJob &&
        this.activeJob.priority === 'background' &&
        job.priority === 'interactive' &&
        !this.activeJob.preempted
      ) {
        this.activeJob.preempted = true;
        this.activeJob.abortController.abort();
        void Promise.resolve(this.activeJob.onPreempt?.());
      }

      void this.drain();
    });
  }

  private insertSorted(job: QueuedJob<any>) {
    const weight = PRIORITY_WEIGHT[job.priority];
    const insertIdx = this.queue.findIndex((item) => PRIORITY_WEIGHT[item.priority] > weight);
    if (insertIdx === -1) {
      this.queue.push(job);
    } else {
      this.queue.splice(insertIdx, 0, job);
    }
  }

  private async drain() {
    if (this.isDraining || this.activeJob) return;
    this.isDraining = true;

    try {
      while (this.queue.length > 0) {
        const next = this.queue.shift()!;
        this.activeJob = next;

        try {
          const result = await next.run(next.abortController.signal);
          if (next.preempted && next.retryOnPreempt) {
            next.preempted = false;
            next.abortController = new AbortController();
            this.insertSorted(next);
          } else {
            next.resolve(result);
          }
        } catch (err) {
          if (next.preempted && next.retryOnPreempt) {
            next.preempted = false;
            next.abortController = new AbortController();
            this.insertSorted(next);
          } else {
            next.reject(err);
          }
        } finally {
          this.activeJob = null;
        }
      }
    } finally {
      this.isDraining = false;
    }
  }
}

export const executionQueue = new PriorityExecutionQueue();
