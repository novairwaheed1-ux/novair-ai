import { Code2, FolderSearch, Compass, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ModelMode, OllamaStatus, Project } from '../../types/novair';

export interface SuggestedPromptItem {
  label: string;
  prompt: string;
  mode: ModelMode;
  agentMode: boolean;
  sendImmediately?: boolean;
  icon: typeof Code2;
}

interface HomeExperienceProps {
  composerSlot: ReactNode;
  activeProject: Project | null;
  ollamaStatus: OllamaStatus | null;
  isRetryingOllama: boolean;
  modelMode: ModelMode;
  preferredModel: string | null;
  onSelectRouting: (mode: ModelMode, preferredModel: string | null) => void;
  onRetryConnection: () => void;
  onPickSuggestion: (item: SuggestedPromptItem) => void;
  onOpenMemory: () => void;
  onOpenTools: () => void;
  onOpenProjects: () => void;
  onOpenSettings: () => void;
  onScrollToTop: () => void;
}

export function HomeExperience({ composerSlot }: HomeExperienceProps) {
  return (
    <div className="flex flex-1 items-center justify-center px-4">
      <div className="w-full max-w-3xl">{composerSlot}</div>
    </div>
  );
}
