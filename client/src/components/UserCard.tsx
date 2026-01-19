import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, UserPlus, MessageCircle, X } from "lucide-react";
import { ExclusivityBadge } from "./ExclusivityBadge";
import { getExclusivityLevel } from "@shared/exclusivity";

interface UserCardProps {
  userId: number;
  name?: string;
  compatibility: number;
  isFriend?: boolean;
  isCrush?: boolean;
  onAddFriend?: () => void;
  onAddCrush?: () => void;
  onRemoveFriend?: () => void;
  onRemoveCrush?: () => void;
  onChat?: () => void;
  onViewProfile?: () => void;
  isLoading?: boolean;
}

export function UserCard({
  userId,
  name = "Usuário",
  compatibility,
  isFriend = false,
  isCrush = false,
  onAddFriend,
  onAddCrush,
  onRemoveFriend,
  onRemoveCrush,
  onChat,
  onViewProfile,
  isLoading = false,
}: UserCardProps) {
  const level = getExclusivityLevel(compatibility);

  return (
    <Card className="p-4 hover:shadow-lg transition-all">
      <div className="space-y-4">
        {/* Header com nome e compatibilidade */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-foreground text-lg">{name}</h3>
            <p className="text-sm text-muted-foreground">ID: {userId}</p>
          </div>
          <ExclusivityBadge level={level} compatibility={compatibility} />
        </div>

        {/* Barra de compatibilidade */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Compatibilidade</span>
            <span className="font-semibold text-lime-400">{compatibility}%</span>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-lime-400 to-cyan-400 transition-all duration-300"
              style={{ width: `${compatibility}%` }}
            />
          </div>
        </div>

        {/* Status badges */}
        <div className="flex gap-2 flex-wrap">
          {isFriend && (
            <Badge className="bg-blue-400/20 text-blue-600 border-blue-400/50">
              👥 Amigo
            </Badge>
          )}
          {isCrush && (
            <Badge className="bg-pink-400/20 text-pink-600 border-pink-400/50">
              ❤️ Crush
            </Badge>
          )}
          {!isFriend && !isCrush && (
            <Badge variant="outline" className="text-muted-foreground">
              Novo
            </Badge>
          )}
        </div>

        {/* Ações */}
        <div className="grid grid-cols-2 gap-2">
          {/* Primeira linha: Adicionar amigo / Chat */}
          <div className="col-span-2 grid grid-cols-2 gap-2">
            {!isFriend ? (
              <Button
                size="sm"
                variant="outline"
                onClick={onAddFriend}
                disabled={isLoading}
                className="gap-1.5"
              >
                <UserPlus className="w-4 h-4" />
                <span className="hidden sm:inline">Amigo</span>
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={onRemoveFriend}
                disabled={isLoading}
                className="gap-1.5 text-destructive hover:text-destructive"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Remover</span>
              </Button>
            )}

            {compatibility >= 50 && (
              <Button
                size="sm"
                variant="default"
                onClick={onChat}
                disabled={isLoading}
                className="gap-1.5 bg-lime-400 hover:bg-lime-500 text-black"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Chat</span>
              </Button>
            )}
          </div>

          {/* Segunda linha: Crush / Perfil */}
          <div className="col-span-2 grid grid-cols-2 gap-2">
            {!isCrush ? (
              <Button
                size="sm"
                variant="outline"
                onClick={onAddCrush}
                disabled={isLoading}
                className="gap-1.5"
              >
                <Heart className="w-4 h-4" />
                <span className="hidden sm:inline">Crush</span>
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={onRemoveCrush}
                disabled={isLoading}
                className="gap-1.5 text-destructive hover:text-destructive"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Remover</span>
              </Button>
            )}

            <Button
              size="sm"
              variant="outline"
              onClick={onViewProfile}
              disabled={isLoading}
              className="gap-1.5"
            >
              Ver Perfil
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
