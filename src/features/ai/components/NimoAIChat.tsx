import { AdBanner } from '@/components/AdBanner';
import { useTaskData } from '@/features/home/hooks/useTaskData';
import { useProfileStore } from '@/features/profile/hooks/useProfileStore';
import {
  aiRouter,
  removeByokKey,
  saveByokKey,
  useAIRuntimeStatus,
  type AIMessage,
  type AIMode,
} from '@/lib/ai';
import { setupExecutorch } from '@/lib/executorch';
import { ragService } from '@/lib/ragService';
import { storage } from '@/lib/storage';
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  Check,
  CircleStop,
  Cloud,
  Cpu,
  Download,
  KeyRound,
  Send,
  Settings,
  Shield,
  Sparkles,
  Star,
  Trash2,
  Zap,
} from 'lucide-react-native';
import * as Device from 'expo-device';
import * as Haptics from 'expo-haptics';
import { useRouter, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { AVAILABLE_MODELS, useModelStore, type AvailableModel } from '../hooks/useModelStore';
import {
  isDemoChatActive,
  setDemoChatActive,
  getDemoSeedStatus,
  DEMO_CHAT_MESSAGES,
} from '@/features/home/services/demoMomentsService';

interface ChatMessageItem {
  role: 'user' | 'assistant';
  content: string;
}

const QUALITY_BADGE: Record<string, { label: string; color: string; bg: string }> = {
  light: { label: 'Lightweight', color: '#566434', bg: '#eef1e4' },
  balanced: { label: 'Balanced', color: '#b5651d', bg: '#f7ede2' },
  best: { label: 'Best Quality', color: '#a3506a', bg: '#f2e7ea' },
};

const AI_MODE_OPTIONS: {
  id: AIMode;
  label: string;
  subtitle: string;
  Icon: typeof Cpu;
}[] = [
  {
    id: 'on_device',
    label: 'On-Device',
    subtitle: '100% offline & private',
    Icon: Cpu,
  },
  {
    id: 'cloud_byok',
    label: 'BYOK',
    subtitle: 'Your key · Instant',
    Icon: KeyRound,
  },
  {
    id: 'cloud_managed',
    label: 'Cloud AI',
    subtitle: 'Managed · Instant',
    Icon: Cloud,
  },
];

function TypingIndicator() {
  const dot1 = useSharedValue(0);
  const dot2 = useSharedValue(0);
  const dot3 = useSharedValue(0);

  useEffect(() => {
    dot1.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: 300, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 300, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
    const t2 = setTimeout(() => {
      dot2.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: 300, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 300, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    }, 150);
    const t3 = setTimeout(() => {
      dot3.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: 300, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 300, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    }, 300);

    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [dot1, dot2, dot3]);

  const style1 = useAnimatedStyle(() => ({ transform: [{ translateY: dot1.value }] }));
  const style2 = useAnimatedStyle(() => ({ transform: [{ translateY: dot2.value }] }));
  const style3 = useAnimatedStyle(() => ({ transform: [{ translateY: dot3.value }] }));

  return (
    <View className="flex-row items-center gap-1 px-3 py-2">
      <Animated.View style={style1} className="w-2 h-2 rounded-full bg-[#a89a8b]" />
      <Animated.View style={style2} className="w-2 h-2 rounded-full bg-[#a89a8b]" />
      <Animated.View style={style3} className="w-2 h-2 rounded-full bg-[#a89a8b]" />
    </View>
  );
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <Animated.View entering={FadeIn.duration(200)} className="items-center py-10 px-6">
      <View className="w-16 h-16 rounded-full bg-[#fde8e8] items-center justify-center mb-4">
        <AlertCircle size={28} color="#dc2626" />
      </View>
      <Text className="font-jakarta text-[15px] font-semibold text-[#27170c] text-center mb-1">
        Something went wrong
      </Text>
      <Text className="font-jakarta text-[12px] text-[#8c7c6c] text-center mb-4">
        {error}
      </Text>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onRetry}
        className="px-6 py-3 rounded-full bg-[#27170c]"
      >
        <Text className="font-jakarta text-[13px] font-bold text-[#fbf9f4]">Try Again</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function ModelCard({
  model,
  isSelected,
  isInstalled,
  installedSize,
  onSelect,
  onDelete,
}: {
  model: AvailableModel;
  isSelected: boolean;
  isInstalled: boolean;
  installedSize?: string;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const badge = QUALITY_BADGE[model.quality];
  const deviceMemoryMB = Device.totalMemory ? Device.totalMemory / (1024 * 1024) : 0;
  const isSupported = deviceMemoryMB === 0 || deviceMemoryMB >= model.minMemoryMB;

  return (
    <TouchableOpacity
      activeOpacity={isSupported ? 0.85 : 1}
      onPress={() => {
        if (!isSupported) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onSelect();
      }}
      style={{ opacity: isSupported ? 1 : 0.6 }}
      className={`rounded-[24px] p-5 border-2 mb-3 ${
        isSelected
          ? 'border-[#566434] bg-[#eef1e4]/60'
          : 'border-[#efe9e1] bg-white'
      }`}
    >
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1 pr-3">
          <Text className="font-playfair text-[18px] font-bold text-[#27170c]">
            {model.characterName}
          </Text>

          {!isSupported ? (
            <View className="flex-row items-center gap-1 mt-1">
              <AlertCircle size={12} color="#dc2626" />
              <Text className="font-jakarta text-[11px] font-semibold text-[#dc2626]">
                Requires {Math.round(model.minMemoryMB / 1024)}GB RAM (Device has{' '}
                {Math.round(deviceMemoryMB / 1024)}GB)
              </Text>
            </View>
          ) : (
            <View className="flex-row items-center flex-wrap gap-2 mt-1.5">
              {model.tag ? (
                <View className="flex-row items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#566434]/10 border border-[#566434]/20">
                  <Sparkles size={10} color="#566434" />
                  <Text className="font-jakarta text-[10px] font-bold text-[#566434]">
                    {model.tag}
                  </Text>
                </View>
              ) : null}

              <View
                className="flex-row items-center gap-1 px-2.5 py-0.5 rounded-full"
                style={{ backgroundColor: badge.bg }}
              >
                <Text
                  className="font-jakarta text-[10px] font-bold"
                  style={{ color: badge.color }}
                >
                  {badge.label}
                </Text>
              </View>

              {isInstalled ? (
                <View className="flex-row items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e3eedb] border border-[#c5dcba]">
                  <Check size={10} color="#3d6b2c" />
                  <Text className="font-jakarta text-[10px] font-bold text-[#3d6b2c]">
                    Installed • {installedSize || model.sizeLabel}
                  </Text>
                </View>
              ) : (
                <View className="flex-row items-center gap-1 px-2 py-0.5 rounded-full bg-[#f4f2ed]">
                  <Text className="font-jakarta text-[10px] font-medium text-[#8c7c6c]">
                    {model.sizeLabel} download
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>

        <View className="flex-row items-center gap-2">
          {isInstalled && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={(e) => {
                e.stopPropagation();
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onDelete();
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              className="w-8 h-8 rounded-full bg-[#fde8e8] items-center justify-center border border-[#fbd0d0]"
            >
              <Trash2 size={14} color="#dc2626" />
            </TouchableOpacity>
          )}

          <View
            className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
              isSelected ? 'border-[#566434] bg-[#566434]' : 'border-[#d2c4bc]'
            }`}
          >
            {isSelected && <Check size={14} color="#fff" />}
          </View>
        </View>
      </View>

      <Text className="font-jakarta text-[13px] text-[#6b5d51] leading-relaxed mt-1">
        {model.description}
      </Text>
    </TouchableOpacity>
  );
}

function ModelDownloadCatalog({
  onStartChat,
  onOpenDemo,
}: {
  onStartChat: (mode: AIMode, modelId?: string) => void;
  onOpenDemo?: () => void;
}) {
  const {
    selectedModelId,
    selectModel,
    installedModelIds,
    modelDiskSizes,
    totalAiStorageUsed,
    deleteModel,
  } = useModelStore();
  const runtime = useAIRuntimeStatus();

  const [byokInput, setByokInput] = useState('');
  const [isSavingKey, setIsSavingKey] = useState(false);

  const selectedModel =
    AVAILABLE_MODELS.find((m) => m.id === selectedModelId) ?? AVAILABLE_MODELS[0];
  const isSelectedInstalled = installedModelIds.includes(selectedModelId);

  const handleSelectMode = async (mode: AIMode) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await aiRouter.setMode(mode);
  };

  const handleSaveByokKey = async () => {
    const trimmed = byokInput.trim();
    if (!trimmed) return;
    setIsSavingKey(true);
    try {
      await saveByokKey(trimmed);
      await aiRouter.setMode('cloud_byok');
      setByokInput('');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleRemoveByokKey = async () => {
    await removeByokKey();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleDelete = (model: AvailableModel) => {
    Alert.alert(
      `Delete ${model.characterName.split(' - ')[0]}?`,
      `This will remove the downloaded files (${modelDiskSizes[model.id] || model.sizeLabel}) from your device. You can download it again whenever you want.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Model',
          style: 'destructive',
          onPress: async () => {
            const ok = await deleteModel(model.id);
            if (ok) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } else {
              Alert.alert('Error', 'Failed to delete model files.');
            }
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
      {/* Hero Section */}
      <Animated.View entering={FadeInDown.duration(400)} className="items-center pt-8 pb-5">
        <View
          className="w-20 h-20 rounded-[28px] bg-[#566434] items-center justify-center mb-4 shadow-lg"
          style={{
            shadowColor: '#566434',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
          }}
        >
          <Bot size={36} color="#ffffff" />
        </View>

        <Text className="font-playfair text-[28px] font-bold text-[#27170c] text-center leading-tight">
          Nimo Companions
        </Text>
        <Text className="font-jakarta text-[14px] text-[#8c7c6c] text-center mt-2 leading-relaxed px-4">
          Your personal, empathetic journaling friend.{'\n'}
          Run offline on your phone or connect Cloud / BYOK instantly.
        </Text>

        {onOpenDemo && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              onOpenDemo();
            }}
            className="mt-4 flex-row items-center gap-2 bg-[#56643415] border border-[#56643440] px-4 py-2 rounded-full"
          >
            <Sparkles size={14} color="#566434" />
            <Text className="font-jakarta text-[12px] font-bold text-[#566434]">
              Preview Screenshot Chat UI
            </Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* AI Connection Mode Switcher */}
      <Animated.View entering={FadeInDown.delay(60)} className="mb-5">
        <Text className="font-jakarta text-[12px] font-bold tracking-wider text-[#a89a8b] uppercase mb-2.5 px-1">
          AI Connection Mode
        </Text>
        <View className="flex-row gap-2">
          {AI_MODE_OPTIONS.map(({ id, label, subtitle, Icon }) => {
            const active = runtime.mode === id;
            return (
              <TouchableOpacity
                key={id}
                activeOpacity={0.85}
                onPress={() => void handleSelectMode(id)}
                className={`flex-1 rounded-[18px] p-3 border-2 ${
                  active
                    ? 'border-[#566434] bg-[#eef1e4]'
                    : 'border-[#ece5db] bg-white'
                }`}
              >
                <View className="flex-row items-center gap-1.5 mb-1">
                  <Icon size={14} color={active ? '#566434' : '#8c7c6c'} />
                  <Text
                    className={`font-jakarta text-[12px] font-bold ${
                      active ? 'text-[#27170c]' : 'text-[#6b5d51]'
                    }`}
                  >
                    {label}
                  </Text>
                </View>
                <Text className="font-jakarta text-[10px] text-[#8c7c6c]" numberOfLines={1}>
                  {subtitle}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </Animated.View>

      {/* BYOK Instant Panel */}
      {runtime.mode === 'cloud_byok' && (
        <Animated.View
          entering={FadeInDown.duration(250)}
          className="mb-5 bg-white border border-[#ece5db] rounded-[24px] p-5"
        >
          <View className="flex-row items-center gap-2 mb-2">
            <Zap size={16} color="#566434" />
            <Text className="font-playfair text-[18px] font-bold text-[#27170c]">
              Instant BYOK (Gemini Key)
            </Text>
          </View>
          <Text className="font-jakarta text-[12.5px] text-[#6b5d51] leading-relaxed mb-4">
            Paste your own Gemini API key. Saved securely on your phone with zero 1 GB model downloads and instant chat startup.
          </Text>

          {runtime.hasByokKey ? (
            <View>
              <View className="flex-row items-center justify-between bg-[#eef1e4] border border-[#d8e0be] rounded-[16px] px-4 py-3 mb-4">
                <View className="flex-row items-center gap-2">
                  <Check size={15} color="#3d6b2c" />
                  <Text className="font-jakarta text-[12.5px] font-bold text-[#3d6b2c]">
                    Personal API key saved & ready
                  </Text>
                </View>
                <TouchableOpacity onPress={() => void handleRemoveByokKey()}>
                  <Text className="font-jakarta text-[12px] font-bold text-[#dc2626]">
                    Remove
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => onStartChat('cloud_byok')}
                className="w-full py-4 rounded-[22px] bg-[#27170c] items-center justify-center flex-row gap-2 shadow-md"
              >
                <Zap size={18} color="#fbf9f4" />
                <Text className="font-jakarta text-[15px] font-bold text-[#fbf9f4]">
                  Open Chat Instantly
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="gap-3">
              <TextInput
                value={byokInput}
                onChangeText={setByokInput}
                placeholder="Paste your Gemini API key (AIza...)"
                placeholderTextColor="#b3a598"
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                className="bg-[#fbf9f4] border border-[#e4e2dd] rounded-[16px] px-4 py-3 font-jakarta text-[13px] text-[#27170c]"
              />
              <TouchableOpacity
                activeOpacity={0.85}
                disabled={!byokInput.trim() || isSavingKey}
                onPress={() => void handleSaveByokKey()}
                className={`w-full py-3.5 rounded-[18px] items-center justify-center ${
                  byokInput.trim() ? 'bg-[#566434]' : 'bg-[#d8d3ca]'
                }`}
              >
                <Text className="font-jakarta text-[14px] font-bold text-white">
                  {isSavingKey ? 'Saving Key…' : 'Save Key & Enable Instant AI'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      )}

      {/* Managed Cloud Panel */}
      {runtime.mode === 'cloud_managed' && (
        <Animated.View
          entering={FadeInDown.duration(250)}
          className="mb-5 bg-white border border-[#ece5db] rounded-[24px] p-5"
        >
          <View className="flex-row items-center gap-2 mb-2">
            <Cloud size={16} color="#566434" />
            <Text className="font-playfair text-[18px] font-bold text-[#27170c]">
              Managed Cloud AI
            </Text>
          </View>
          <Text className="font-jakarta text-[12.5px] text-[#6b5d51] leading-relaxed mb-4">
            Opens immediately with no local model download. Uses Nimo&apos;s cloud proxy once enabled for your account.
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onStartChat('cloud_managed')}
            className="w-full py-4 rounded-[22px] bg-[#27170c] items-center justify-center flex-row gap-2 shadow-md"
          >
            <Cloud size={18} color="#fbf9f4" />
            <Text className="font-jakarta text-[15px] font-bold text-[#fbf9f4]">
              Open Cloud Chat
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* On-Device Model Catalog */}
      {runtime.mode === 'on_device' && (
        <>
          <Animated.View
            entering={FadeInDown.delay(80)}
            className="mb-5 bg-white border border-[#ece5db] rounded-[20px] p-4 flex-row items-center justify-between shadow-sm"
          >
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-full bg-[#f4f2ed] items-center justify-center">
                <Cpu size={20} color="#566434" />
              </View>
              <View>
                <Text className="font-jakarta text-[13px] font-bold text-[#27170c]">
                  On-Device AI Storage
                </Text>
                <Text className="font-jakarta text-[11px] text-[#8c7c6c] mt-0.5">
                  {installedModelIds.length === 0
                    ? 'No models installed on device'
                    : `${installedModelIds.length} companion${installedModelIds.length > 1 ? 's' : ''} installed`}
                </Text>
              </View>
            </View>
            <View className="bg-[#eef1e4] px-3 py-1.5 rounded-full border border-[#d8e0be]">
              <Text className="font-jakarta text-[12px] font-bold text-[#566434]">
                {totalAiStorageUsed}
              </Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(120)} className="flex-row justify-center gap-2 mb-6">
            {[
              { icon: Star, label: 'Empathetic' },
              { icon: Shield, label: '100% Private' },
              { icon: Sparkles, label: 'Always Offline' },
            ].map(({ icon: Icon, label }) => (
              <View
                key={label}
                className="flex-row items-center gap-1.5 bg-[#f0eee9] px-3 py-1.5 rounded-full border border-[#e4e2dd]"
              >
                <Icon size={12} color="#566434" />
                <Text className="font-jakarta text-[11px] font-semibold text-[#566434]">
                  {label}
                </Text>
              </View>
            ))}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200)}>
            <Text className="font-jakarta text-[12px] font-bold tracking-wider text-[#a89a8b] uppercase mb-3 px-1">
              Choose Your Companion
            </Text>

            {AVAILABLE_MODELS.map((model) => (
              <ModelCard
                key={model.id}
                model={model}
                isSelected={selectedModelId === model.id}
                isInstalled={installedModelIds.includes(model.id)}
                installedSize={modelDiskSizes[model.id]}
                onSelect={() => selectModel(model.id)}
                onDelete={() => handleDelete(model)}
              />
            ))}
          </Animated.View>

          {selectedModelId && (
            <Animated.View entering={FadeInUp.duration(300)} className="mt-4">
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  onStartChat('on_device', selectedModelId);
                }}
                className="w-full py-4 rounded-[22px] bg-[#27170c] items-center justify-center flex-row gap-2 shadow-md"
              >
                {isSelectedInstalled ? (
                  <>
                    <Bot size={18} color="#fbf9f4" />
                    <Text className="font-jakarta text-[15px] font-bold text-[#fbf9f4]">
                      Chat with {selectedModel.characterName.split(' - ')[0]}
                    </Text>
                  </>
                ) : (
                  <>
                    <Download size={18} color="#fbf9f4" />
                    <Text className="font-jakarta text-[15px] font-bold text-[#fbf9f4]">
                      Download & Chat ({selectedModel.sizeLabel})
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <Text className="font-jakarta text-[11px] text-[#a89a8b] text-center mt-2">
                {isSelectedInstalled
                  ? 'Model is ready on your device. Zero cloud latency.'
                  : 'Your companion will live securely and privately on your device.'}
              </Text>
            </Animated.View>
          )}
        </>
      )}

      {/* Info Note */}
      <Animated.View
        entering={FadeInDown.delay(350)}
        className="mt-6 bg-[#f7ede2] rounded-[20px] p-4 border border-[#f0e0cc]"
      >
        <Text className="font-jakarta text-[12px] font-semibold text-[#b5651d] mb-1">
          💡 Complete Privacy & Speed Choice
        </Text>
        <Text className="font-jakarta text-[12px] text-[#8a6d4a] leading-relaxed">
          On-Device companions stay 100% offline. Switching to BYOK or Cloud AI skips local downloads and opens chat immediately.
        </Text>
      </Animated.View>
      </ScrollView>

      <AdBanner bottomSpacer={22} />
    </View>
  );
}

function buildSystemPrompt(model: AvailableModel, userName: string): string {
  return `You are ${model.name}, a mindful journaling companion for ${userName}. ${model.personaSummary} Reply in 1 to 2 warm, concise sentences. Never simulate the user or continue conversation on your own. Stop immediately when your response is complete.`;
}

function MessageBubble({
  role,
  content,
  modelName = 'Nimo',
}: {
  role: 'user' | 'assistant';
  content: string;
  modelName?: string;
}) {
  const isUser = role === 'user';
  return (
    <Animated.View
      entering={FadeInDown.duration(250)}
      className={`max-w-[85%] mb-3 ${isUser ? 'self-end' : 'self-start'}`}
    >
      {!isUser && (
        <View className="flex-row items-center gap-1.5 mb-1">
          <View className="w-5 h-5 rounded-full bg-[#566434] items-center justify-center">
            <Bot size={11} color="#ffffff" />
          </View>
          <Text className="font-jakarta text-[10px] font-semibold text-[#a89a8b]">{modelName}</Text>
        </View>
      )}
      <View
        className={`px-4 py-3 ${
          isUser
            ? 'bg-[#27170c] rounded-[20px] rounded-br-[6px]'
            : 'bg-white border border-[#efe9e1] rounded-[20px] rounded-bl-[6px]'
        }`}
      >
        <Text
          className={`font-jakarta text-[14px] leading-relaxed ${
            isUser ? 'text-[#fbf9f4]' : 'text-[#27170c]'
          }`}
        >
          {content}
        </Text>
      </View>
    </Animated.View>
  );
}

function ChatInterface({
  selectedModel,
  onBack,
}: {
  selectedModel: AvailableModel;
  onBack: () => void;
}) {
  const router = useRouter();
  const isDemo = isDemoChatActive();
  const runtime = useAIRuntimeStatus();

  const [inputText, setInputText] = useState(() =>
    isDemo ? 'Suggest a gentle evening reflection prompt for tonight' : ''
  );
  const scrollViewRef = useRef<ScrollView>(null);
  const [messageHistory, setMessageHistory] = useState<ChatMessageItem[]>([]);
  const [streamingResponse, setStreamingResponse] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const { profile } = useProfileStore();
  const { todayTasks } = useTaskData();
  const [demoExtraMessages, setDemoExtraMessages] = useState<ChatMessageItem[]>([]);

  // Warm up on-device model only when mode is 'on_device'. BYOK & Cloud skip this completely.
  useEffect(() => {
    if (!isDemo && runtime.mode === 'on_device') {
      void aiRouter.warmupOnDevice();
    }
  }, [isDemo, runtime.mode, selectedModel.id]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messageHistory, streamingResponse, isSending, demoExtraMessages]);

  const incrementAiUsage = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    const savedDate = storage.getString('ai_usage_date');
    let count = savedDate !== today ? 0 : storage.getNumber('ai_usage_count') || 0;
    if (savedDate !== today) {
      storage.set('ai_usage_date', today);
    }
    count += 1;
    storage.set('ai_usage_count', count);
  }, []);

  const handleStop = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    void aiRouter.interruptInteractive();
  }, []);

  const isReady = isDemo || runtime.isReady;
  const isGenerating = isSending || runtime.isGenerating;

  const sendMessage = useCallback(
    async (forcedText?: string) => {
      const text = (forcedText || inputText).trim();
      if (!text) return;

      if (isDemo) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setInputText('');
        setDemoExtraMessages((prev) => [
          ...prev,
          { role: 'user', content: text },
          {
            role: 'assistant',
            content:
              'Thank you for sharing that reflection with me! I have saved it to your reflections. Is there anything else on your mind today?',
          },
        ]);
        return;
      }

      if (isGenerating || !isReady) return;

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setInputText('');
      setChatError(null);
      setIsSending(true);
      setStreamingResponse('');
      incrementAiUsage();

      const nextHistory: ChatMessageItem[] = [...messageHistory, { role: 'user', content: text }];
      setMessageHistory(nextHistory);

      try {
        const userName = profile.name ? profile.name.split(' ')[0] : 'friend';
        const systemPrompt = buildSystemPrompt(selectedModel, userName);

        const isGreetingOrShort =
          text.length < 15 &&
          /^(hi|hello|hey|good\s*(morning|afternoon|evening)|howdy|sup|what'?s\s*up|yo)\b/i.test(
            text
          );

        let finalPrompt = text;
        if (!isGreetingOrShort) {
          const docLimit = selectedModel.ragMomentsCount || 2;
          const relevantDocs = await ragService.queryRelevantMoments(text, docLimit);

          if (relevantDocs.length > 0) {
            const memoriesText = relevantDocs
              .map((doc, idx) => {
                const meta = doc.metadata || {};
                const emotionStr = meta.emotion ? ` (Emotion: ${meta.emotion})` : '';
                const titleStr = meta.title ? ` [Title: ${meta.title}]` : '';
                const dateStr = meta.createdAt ? ` [Date: ${meta.createdAt.split('T')[0]}]` : '';
                return `${idx + 1}. "${doc.document}"${titleStr}${dateStr}${emotionStr}`;
              })
              .join('\n');

            finalPrompt = `Relevant past reflections:\n${memoriesText}\n\n${text}`;
          }
        }

        // Keep recent bounded conversation history (last 8 turns) in app state
        const windowedPrior = messageHistory.slice(-8).map<AIMessage>((m) => ({
          role: m.role,
          content: m.content,
        }));

        const messagesForRouter: AIMessage[] = [
          { role: 'system', content: systemPrompt },
          ...windowedPrior,
          { role: 'user', content: finalPrompt },
        ];

        const result = await aiRouter.streamText(
          {
            taskType: 'chat',
            priority: 'interactive',
            messages: messagesForRouter,
          },
          {
            onToken: (_token, accumulated) => {
              setStreamingResponse(accumulated);
            },
          }
        );

        const replyText = result.text.trim();
        if (replyText) {
          setMessageHistory((prev) => [...prev, { role: 'assistant', content: replyText }]);
        }
      } catch (e: any) {
        console.warn('AI router chat error:', e);
        setChatError(e?.message ?? 'Failed to get a response.');
      } finally {
        setStreamingResponse('');
        setIsSending(false);
      }
    },
    [inputText, isDemo, isGenerating, isReady, messageHistory, profile.name, selectedModel, incrementAiUsage]
  );

  const status: 'downloading' | 'loading' | 'ready' | 'error' = isDemo
    ? 'ready'
    : runtime.error || chatError
      ? 'error'
      : isReady
        ? 'ready'
        : runtime.phase === 'downloading'
          ? 'downloading'
          : 'loading';

  const headerTitle =
    runtime.mode === 'cloud_byok'
      ? 'Nimo · BYOK'
      : runtime.mode === 'cloud_managed'
        ? 'Nimo · Cloud AI'
        : selectedModel.characterName;

  if ((runtime.error || chatError) && !isDemo && messageHistory.length === 0) {
    return (
      <View className="flex-1">
        <ChatHeader modelName={headerTitle} onBack={onBack} status="error" mode={runtime.mode} />
        <View className="flex-1 justify-center">
          <ErrorState
            error={runtime.error ?? chatError ?? 'Unknown error occurred'}
            onRetry={onBack}
          />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <ChatHeader
        modelName={headerTitle}
        onBack={onBack}
        status={status}
        progress={runtime.downloadProgress}
        mode={runtime.mode}
      />

      <ScrollView
        ref={scrollViewRef}
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 16, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Inline Initialization Banner (only shown for On-Device downloading/loading) */}
        {!isReady && !isDemo && runtime.mode === 'on_device' && (
          <Animated.View
            entering={FadeIn.duration(300)}
            className="mb-4 bg-[#eef1e4] rounded-[18px] p-3.5 border border-[#d8e0be] flex-row items-center gap-3"
          >
            <ActivityIndicator size="small" color="#566434" />
            <View className="flex-1">
              <Text className="font-jakarta text-[13px] font-semibold text-[#3d4822]">
                {status === 'downloading'
                  ? `Downloading companion (${Math.round(runtime.downloadProgress * 100)}%)…`
                  : `Welcoming ${selectedModel.characterName}…`}
              </Text>
              <Text className="font-jakarta text-[11px] text-[#63723c] mt-0.5">
                Getting ready to chat with you
              </Text>
            </View>
          </Animated.View>
        )}

        {/* Empty state */}
        {!isDemo && messageHistory.length === 0 && (
          <Animated.View entering={FadeIn.duration(400)} className="items-center pt-8">
            <View className="w-16 h-16 rounded-full bg-[#eef1e4] items-center justify-center mb-4">
              <Sparkles size={28} color="#566434" />
            </View>
            <Text className="font-playfair text-[22px] font-bold text-[#27170c] text-center">
              What&apos;s on your mind?
            </Text>
            <Text className="font-jakarta text-[13px] text-[#8c7c6c] text-center mt-2 leading-relaxed px-6">
              Ask Nimo to reflect on your journal, suggest prompts, or just chat about your day.
            </Text>

            <View className="flex-row flex-wrap justify-center gap-2 mt-6">
              {[
                'What patterns do you see?',
                'Write me a gratitude prompt',
                'Summarize my week',
                'How can I feel better today?',
              ].map((suggestion) => (
                <TouchableOpacity
                  key={suggestion}
                  activeOpacity={0.7}
                  disabled={!isReady}
                  onPress={() => void sendMessage(suggestion)}
                  className={`bg-white border border-[#efe9e1] rounded-full px-4 py-2.5 ${
                    !isReady ? 'opacity-50' : ''
                  }`}
                >
                  <Text className="font-jakarta text-[12px] text-[#6b5d51]">{suggestion}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}

        {/* Message bubbles */}
        {(isDemo ? [...DEMO_CHAT_MESSAGES, ...demoExtraMessages] : messageHistory).map((msg, idx) => (
          <MessageBubble
            key={idx}
            role={msg.role as 'user' | 'assistant'}
            content={msg.content}
            modelName={
              runtime.mode === 'cloud_byok' || runtime.mode === 'cloud_managed'
                ? 'Nimo'
                : selectedModel.name
            }
          />
        ))}

        {/* Streaming response */}
        {!isDemo && isGenerating && streamingResponse.length > 0 && (
          <Animated.View entering={FadeIn.duration(150)} className="self-start max-w-[85%] mb-3">
            <View className="flex-row items-center gap-1.5 mb-1">
              <View className="w-5 h-5 rounded-full bg-[#566434] items-center justify-center">
                <Bot size={11} color="#ffffff" />
              </View>
              <Text className="font-jakarta text-[10px] font-semibold text-[#a89a8b]">
                {selectedModel.name}
              </Text>
            </View>
            <View className="bg-white border border-[#efe9e1] rounded-[20px] rounded-bl-[6px] px-4 py-3">
              <Text className="font-jakarta text-[14px] leading-relaxed text-[#27170c]">
                {streamingResponse}
              </Text>
            </View>
          </Animated.View>
        )}

        {/* Typing indicator */}
        {!isDemo && isGenerating && streamingResponse.length === 0 && (
          <View className="self-start mb-3">
            <View className="flex-row items-center gap-1.5 mb-1">
              <View className="w-5 h-5 rounded-full bg-[#566434] items-center justify-center">
                <Bot size={11} color="#ffffff" />
              </View>
              <Text className="font-jakarta text-[10px] font-semibold text-[#a89a8b]">
                {selectedModel.name}
              </Text>
            </View>
            <View className="bg-white border border-[#efe9e1] rounded-[20px] rounded-bl-[6px] px-2 py-1">
              <TypingIndicator />
            </View>
          </View>
        )}

        {chatError && messageHistory.length > 0 && (
          <View className="bg-[#fde8e8] border border-[#fbd0d0] rounded-[16px] px-4 py-2.5 mb-3">
            <Text className="font-jakarta text-[12px] text-[#dc2626]">{chatError}</Text>
          </View>
        )}
      </ScrollView>

      {/* Input Bar */}
      <View className="px-4 pb-4 pt-2 border-t border-[#efe9e1] bg-[#fbf9f4]">
        {(!todayTasks || todayTasks.length === 0) && !isDemo ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(app)')}
            className="flex-row items-center justify-center bg-[#b5651d] rounded-[22px] py-4 shadow-md"
          >
            <Sparkles size={16} color="#ffffff" style={{ marginRight: 8 }} />
            <Text className="font-jakarta text-[15px] font-bold text-[#ffffff]">
              Set a daily task to unlock chat
            </Text>
          </TouchableOpacity>
        ) : (
          <View className="flex-row items-end gap-2 bg-white rounded-[22px] border border-[#ece5db] px-4 py-2">
            <TextInput
              className="flex-1 font-jakarta text-[14px] text-[#27170c] max-h-[100px] py-1.5"
              placeholder={
                isDemo
                  ? 'Message your companion...'
                  : !isReady
                    ? `Preparing ${selectedModel.characterName}...`
                    : isGenerating
                      ? 'Thinking...'
                      : 'Message your companion...'
              }
              placeholderTextColor="#b3a598"
              value={inputText}
              onChangeText={setInputText}
              multiline
              editable={isDemo || (isReady && !isGenerating)}
              onSubmitEditing={() => void sendMessage()}
              blurOnSubmit={false}
            />
            {isGenerating && !isDemo ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleStop}
                className="w-9 h-9 rounded-full items-center justify-center bg-[#b5651d]"
                accessibilityLabel="Stop generation"
              >
                <CircleStop size={18} color="#ffffff" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => void sendMessage()}
                disabled={!inputText.trim() || (!isDemo && !isReady)}
                className={`w-9 h-9 rounded-full items-center justify-center ${
                  inputText.trim() && (isDemo || isReady) ? 'bg-[#566434]' : 'bg-[#e4e2dd]'
                }`}
              >
                <Send
                  size={16}
                  color={inputText.trim() && (isDemo || isReady) ? '#ffffff' : '#a89a8b'}
                />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function ChatHeader({
  modelName,
  onBack,
  status,
  progress = 0,
  mode = 'on_device',
}: {
  modelName: string;
  onBack: () => void;
  status: 'downloading' | 'loading' | 'ready' | 'error';
  progress?: number;
  mode?: AIMode;
}) {
  const readyLabel =
    mode === 'cloud_byok'
      ? 'BYOK · Instant'
      : mode === 'cloud_managed'
        ? 'Cloud AI · Ready'
        : 'On-device · Ready';

  const statusConfig = {
    downloading: { label: `Downloading (${Math.round(progress * 100)}%)…`, color: '#b5651d' },
    loading: { label: 'Loading into memory…', color: '#b5651d' },
    ready: { label: readyLabel, color: '#566434' },
    error: { label: 'Error', color: '#dc2626' },
  };

  const { label, color } = statusConfig[status];

  return (
    <View className="px-5 pt-4 pb-3 border-b border-[#efe9e1] flex-row items-center justify-between">
      <View className="flex-row items-center flex-1 mr-2">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onBack();
          }}
          className="w-9 h-9 rounded-full bg-[#f0eee9] items-center justify-center border border-[#e4e2dd] mr-3"
        >
          <ArrowLeft size={16} color="#4f453f" />
        </TouchableOpacity>
        <View className="flex-row items-center gap-3 flex-1">
          <View className="w-10 h-10 rounded-full bg-[#566434] items-center justify-center">
            <Bot size={20} color="#ffffff" />
          </View>
          <View className="flex-1">
            <Text className="font-playfair text-[18px] font-bold text-[#27170c]" numberOfLines={1}>
              {modelName}
            </Text>
            <View className="flex-row items-center gap-1">
              <View className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
              <Text className="font-jakarta text-[11px]" style={{ color }} numberOfLines={1}>
                {label}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onBack();
        }}
        className="flex-row items-center gap-1.5 bg-[#f0eee9] px-3 py-1.5 rounded-full border border-[#e4e2dd]"
      >
        <Settings size={13} color="#566434" />
        <Text className="font-jakarta text-[11px] font-bold text-[#566434]">Models</Text>
      </TouchableOpacity>
    </View>
  );
}

export function NimoAIChat() {
  const {
    selectedModelId,
    selectedModel,
    isModelActivated,
    activateModel,
    deactivateModel,
    refreshInstalledModels,
  } = useModelStore();
  const runtime = useAIRuntimeStatus();
  const [isDemo, setIsDemo] = useState(isDemoChatActive());
  const [isCloudChatOpen, setIsCloudChatOpen] = useState(
    () => runtime.mode !== 'on_device' && runtime.isReady
  );

  useFocusEffect(
    useCallback(() => {
      refreshInstalledModels();
      getDemoSeedStatus().then((status) => {
        if (status.isSeeded) {
          setDemoChatActive(true);
          setIsDemo(true);
        } else {
          setIsDemo(isDemoChatActive());
        }
      });
    }, [refreshInstalledModels])
  );

  if (isDemo) {
    const demoModel = AVAILABLE_MODELS[0];
    return (
      <ChatInterface
        selectedModel={demoModel}
        onBack={() => {
          setDemoChatActive(false);
          setIsDemo(false);
        }}
      />
    );
  }

  const shouldShowChat =
    runtime.mode === 'on_device'
      ? Boolean(selectedModelId && selectedModel && isModelActivated)
      : isCloudChatOpen;

  if (!shouldShowChat) {
    return (
      <ModelDownloadCatalog
        onStartChat={(mode, modelId) => {
          if (mode === 'on_device' && modelId) {
            setupExecutorch();
            activateModel(modelId);
          } else {
            setIsCloudChatOpen(true);
          }
        }}
        onOpenDemo={() => {
          setDemoChatActive(true);
          setIsDemo(true);
        }}
      />
    );
  }

  return (
    <ChatInterface
      selectedModel={selectedModel}
      onBack={() => {
        if (runtime.mode === 'on_device') {
          deactivateModel();
        } else {
          setIsCloudChatOpen(false);
        }
      }}
    />
  );
}
