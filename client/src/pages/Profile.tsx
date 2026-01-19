import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Heart, Briefcase, Users, User as UserIcon, Edit2, Share2 } from "lucide-react";
import { useState } from "react";

export default function Profile() {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("pessoal");

  // Queries
  const { data: profile, isLoading: profileLoading } = trpc.profile.getMyProfile.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: trustProgress } = trpc.profile.getTrustProgress.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: badges } = trpc.profile.getBadges.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: groups } = trpc.profile.getGroups.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Você precisa estar autenticado para ver o perfil</p>
        </Card>
      </div>
    );
  }

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse">Carregando perfil...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header do Perfil */}
      <div className="bg-gradient-to-b from-muted to-background border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-6">
              {/* Foto de Perfil */}
              <div className="w-24 h-24 rounded-full bg-muted border-2 border-border overflow-hidden">
                {profile?.photoUrl ? (
                  <img src={profile.photoUrl} alt={profile.name || "Perfil"} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted-foreground/10">
                    <UserIcon className="w-12 h-12 text-muted-foreground" />
                  </div>
                )}
              </div>

              {/* Informações Básicas */}
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-foreground mb-2">{profile?.name || "Usuário"}</h1>
                <p className="text-muted-foreground mb-4">{profile?.bio || "Sem bio"}</p>

                {/* Nível de Confiabilidade */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">Nível de Confiabilidade:</span>
                    <Badge variant="outline" className="text-base font-semibold">
                      {trustProgress?.currentLevel}.{trustProgress?.currentSubLevel}
                    </Badge>
                  </div>
                  <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-lime-400 to-cyan-400"
                      style={{
                        width: `${((trustProgress?.currentLevel || 1) / 5) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                {/* XP e Pontos */}
                <div className="flex gap-6 text-sm">
                  <div>
                    <span className="text-muted-foreground">XP Total:</span>
                    <span className="ml-2 font-semibold text-foreground">{profile?.totalXP || 0}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Pontos:</span>
                    <span className="ml-2 font-semibold text-foreground">{profile?.totalPoints || 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Botões de Ação */}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <Edit2 className="w-4 h-4" />
                Editar
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <Share2 className="w-4 h-4" />
                Compartilhar
              </Button>
            </div>
          </div>

          {/* Badges */}
          {badges && badges.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium text-muted-foreground mb-3">Badges Conquistadas</p>
              <div className="flex flex-wrap gap-3">
                {badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-2 px-3 py-2 bg-muted rounded-full border border-border hover:border-foreground/50 transition-colors"
                    title={badge.description || ""}
                  >
                    <span className="text-lg">{badge.icon || "🏆"}</span>
                    <span className="text-sm font-medium text-foreground">{badge.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs de Seções */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="pessoal" className="gap-2">
              <UserIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Pessoal</span>
            </TabsTrigger>
            <TabsTrigger value="amorosa" className="gap-2">
              <Heart className="w-4 h-4" />
              <span className="hidden sm:inline">Amorosa</span>
            </TabsTrigger>
            <TabsTrigger value="profissional" className="gap-2">
              <Briefcase className="w-4 h-4" />
              <span className="hidden sm:inline">Profissional</span>
            </TabsTrigger>
            <TabsTrigger value="grupos" className="gap-2">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Grupos</span>
            </TabsTrigger>
          </TabsList>

          {/* Seção Pessoal */}
          <TabsContent value="pessoal" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 text-foreground">Informações Pessoais</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Bio</p>
                  <p className="text-foreground">{profile?.bio || "Nenhuma bio adicionada"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Membro desde</p>
                  <p className="text-foreground">
                    {profile?.createdAt
                      ? new Date(profile.createdAt).toLocaleDateString("pt-BR")
                      : "Data desconhecida"}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">Hobbies & Interesses</h3>
              <p className="text-muted-foreground text-sm">Complete seu questionário de Pessoal para desbloquear esta seção</p>
            </Card>
          </TabsContent>

          {/* Seção Amorosa */}
          <TabsContent value="amorosa" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 text-foreground">Compatibilidade Amorosa</h2>
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg border border-border">
                  <p className="text-sm text-muted-foreground mb-2">Progresso no Questionário Amoroso</p>
                  <p className="text-foreground font-semibold">Nível {trustProgress?.currentLevel}.{trustProgress?.currentSubLevel}</p>
                </div>
                <p className="text-muted-foreground text-sm">
                  Responda mais questionários para aumentar sua compatibilidade amorosa e desbloquear novos recursos
                </p>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">Tipo de Relacionamento Desejado</h3>
              <p className="text-muted-foreground text-sm">Complete seu questionário para revelar esta informação</p>
            </Card>
          </TabsContent>

          {/* Seção Profissional */}
          <TabsContent value="profissional" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 text-foreground">Perfil Profissional</h2>
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg border border-border">
                  <p className="text-sm text-muted-foreground mb-2">Progresso no Questionário Profissional</p>
                  <p className="text-foreground font-semibold">Nível {trustProgress?.currentLevel}.{trustProgress?.currentSubLevel}</p>
                </div>
                <p className="text-muted-foreground text-sm">
                  Compartilhe sua experiência profissional e encontre parceiros de trabalho compatíveis
                </p>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">Área de Atuação</h3>
              <p className="text-muted-foreground text-sm">Complete seu questionário para revelar esta informação</p>
            </Card>
          </TabsContent>

          {/* Seção Grupos */}
          <TabsContent value="grupos" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 text-foreground">Comunidades & Grupos</h2>
              {groups && groups.length > 0 ? (
                <div className="grid gap-4">
                  {groups.map((group) => (
                    <div key={group.id} className="p-4 bg-muted rounded-lg border border-border hover:border-foreground/50 transition-colors cursor-pointer">
                      <h4 className="font-semibold text-foreground mb-1">{group.name}</h4>
                      <p className="text-sm text-muted-foreground">{group.description}</p>
                      <p className="text-xs text-muted-foreground mt-2">{group.memberCount} membros</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">Você ainda não participa de nenhum grupo</p>
              )}
            </Card>

            <Button className="w-full">Explorar Grupos</Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
