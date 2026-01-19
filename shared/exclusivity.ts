/**
 * Sistema de Exclusividades - Recursos desbloqueados por compatibilidade
 * Cada nível de compatibilidade desbloqueia novos recursos na plataforma
 */

export const EXCLUSIVITY_LEVELS = {
  BASIC: {
    minCompatibility: 0,
    name: "Básico",
    icon: "🔓",
    features: ["Perfil público", "Ver compatibilidade"],
    color: "text-gray-500",
  },
  CHAT: {
    minCompatibility: 50,
    name: "Chat",
    icon: "💬",
    features: ["Mensagens de texto"],
    color: "text-blue-500",
  },
  AUDIO: {
    minCompatibility: 70,
    name: "Áudio",
    icon: "🎵",
    features: ["Mensagens de áudio", "Reações personalizadas"],
    color: "text-purple-500",
  },
  CALL: {
    minCompatibility: 85,
    name: "Chamadas",
    icon: "📞",
    features: ["Chamadas de voz", "Chamadas de vídeo"],
    color: "text-green-500",
  },
  PRIVATE_MOMENTS: {
    minCompatibility: 90,
    name: "Momentos Privados",
    icon: "🤫",
    features: ["Fotos exclusivas", "Diários privados", "Conteúdo restrito"],
    color: "text-pink-500",
  },
  CONVERGENCE: {
    minCompatibility: 95,
    name: "Convergência",
    icon: "✨",
    features: ["Feed compartilhado", "Atividades conjuntas", "Modo duplo"],
    color: "text-lime-500",
  },
} as const;

export type ExclusivityLevel = keyof typeof EXCLUSIVITY_LEVELS;

export interface AccessPermission {
  canChat: boolean;
  canAudio: boolean;
  canCall: boolean;
  canPrivateMoments: boolean;
  canConvergence: boolean;
  currentLevel: ExclusivityLevel;
  compatibility: number;
}

/**
 * Calcula o nível de exclusividade baseado na compatibilidade
 */
export function getExclusivityLevel(compatibility: number): ExclusivityLevel {
  if (compatibility >= 95) return "CONVERGENCE";
  if (compatibility >= 90) return "PRIVATE_MOMENTS";
  if (compatibility >= 85) return "CALL";
  if (compatibility >= 70) return "AUDIO";
  if (compatibility >= 50) return "CHAT";
  return "BASIC";
}

/**
 * Calcula as permissões de acesso baseado na compatibilidade
 */
export function getAccessPermissions(compatibility: number): AccessPermission {
  const level = getExclusivityLevel(compatibility);

  return {
    canChat: compatibility >= 50,
    canAudio: compatibility >= 70,
    canCall: compatibility >= 85,
    canPrivateMoments: compatibility >= 90,
    canConvergence: compatibility >= 95,
    currentLevel: level,
    compatibility,
  };
}

/**
 * Retorna o próximo nível desbloqueável e quanto falta de compatibilidade
 */
export function getNextExclusivityMilestone(compatibility: number) {
  const milestones = [50, 70, 85, 90, 95];
  const nextMilestone = milestones.find((m) => m > compatibility);

  if (!nextMilestone) {
    return {
      nextLevel: "CONVERGENCE",
      nextMilestone: 95,
      compatibilityNeeded: 0,
      isMaxed: true,
    };
  }

  const levelNames: Record<number, ExclusivityLevel> = {
    50: "CHAT",
    70: "AUDIO",
    85: "CALL",
    90: "PRIVATE_MOMENTS",
    95: "CONVERGENCE",
  };

  return {
    nextLevel: levelNames[nextMilestone],
    nextMilestone,
    compatibilityNeeded: nextMilestone - compatibility,
    isMaxed: false,
  };
}
