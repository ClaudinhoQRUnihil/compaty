import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, Users, Zap, MessageCircle, User as UserIcon } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();

  // Se não autenticado, mostrar landing page
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted">
        {/* Header */}
        <header className="border-b border-border/50">
          <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-cyan-400">
              %
            </div>
            <Button onClick={() => setLocation("/login")}>Entrar</Button>
          </div>
        </header>

        {/* Hero */}
        <main className="max-w-6xl mx-auto px-4 py-20">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
              A porcentagem perfeita entre você e o mundo
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Conecte-se com pessoas reais baseado em compatibilidade genuína. Amorosa, profissional,
              amizade ou valores — encontre sua verdadeira afinidade.
            </p>
            <Button size="lg" className="gap-2">
              Começar Agora
            </Button>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            <Card className="p-8 text-center hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-lime-400/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-lime-400" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Compatibilidade Real</h3>
              <p className="text-muted-foreground">
                1.000 perguntas estruturadas em 4 dimensões revelam sua verdadeira afinidade
              </p>
            </Card>

            <Card className="p-8 text-center hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-cyan-400/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Heart className="w-6 h-6 text-cyan-400" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Autenticidade Comprovada</h3>
              <p className="text-muted-foreground">
                Verificação de identidade e reconhecimento facial garantem perfis reais
              </p>
            </Card>

            <Card className="p-8 text-center hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-lime-400/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-lime-400" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Experiência Gamificada</h3>
              <p className="text-muted-foreground">
                Desbloqueie recursos exclusivos conforme aumenta sua compatibilidade
              </p>
            </Card>
          </div>

          {/* Exclusividades */}
          <div className="bg-muted/50 border border-border rounded-lg p-8 mb-16">
            <h2 className="text-2xl font-bold text-foreground mb-8 text-center">
              Recursos Exclusivos por Compatibilidade
            </h2>
            <div className="grid md:grid-cols-5 gap-4">
              {[
                { percentage: "50%+", feature: "Chat Básico", icon: "💬" },
                { percentage: "70%+", feature: "Áudios & Reações", icon: "🎙️" },
                { percentage: "85%+", feature: "Chamadas", icon: "📞" },
                { percentage: "90%+", feature: "Momentos Privados", icon: "🔒" },
                { percentage: "95%+", feature: "Modo Convergência", icon: "✨" },
              ].map((item) => (
                <div key={item.percentage} className="text-center p-4 bg-background rounded-lg border border-border/50">
                  <div className="text-3xl mb-2">{item.icon}</div>
                  <p className="font-bold text-lime-400 mb-1">{item.percentage}</p>
                  <p className="text-sm text-foreground">{item.feature}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <Button size="lg" className="gap-2">
              Criar Conta Agora
            </Button>
          </div>
        </main>
      </div>
    );
  }

  // Se autenticado, mostrar dashboard com abas
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-cyan-400">
            %
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.name}</span>
            <Button variant="outline" size="sm" onClick={logout}>
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Navegação Principal */}
      <div className="sticky top-16 z-40 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <Tabs defaultValue="feed" className="w-full">
            <TabsList className="grid w-full grid-cols-6 bg-transparent border-b border-border rounded-none h-auto p-0">
              <TabsTrigger
                value="feed"
                onClick={() => setLocation("/feed")}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-lime-400"
              >
                <Zap className="w-4 h-4 mr-2" />
                Feed
              </TabsTrigger>
              <TabsTrigger
                value="questionnaires"
                onClick={() => setLocation("/questionnaires")}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-lime-400"
              >
                <Zap className="w-4 h-4 mr-2" />
                Questionários
              </TabsTrigger>
              <TabsTrigger
                value="amigos"
                onClick={() => setLocation("/friends")}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-lime-400"
              >
                <Users className="w-4 h-4 mr-2" />
                Amigos
              </TabsTrigger>
              <TabsTrigger
                value="crushes"
                onClick={() => setLocation("/crushes")}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-lime-400"
              >
                <Heart className="w-4 h-4 mr-2" />
                Crushes
              </TabsTrigger>
              <TabsTrigger
                value="grupos"
                onClick={() => setLocation("/groups")}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-lime-400"
              >
                <Users className="w-4 h-4 mr-2" />
                Grupos
              </TabsTrigger>
              <TabsTrigger
                value="chat"
                onClick={() => setLocation("/chat")}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-lime-400"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Chat
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">Bem-vindo ao Percent!</h2>
          <p className="text-muted-foreground mb-8">
            Navegue pelas abas acima para explorar a plataforma
          </p>
          <Button onClick={() => setLocation("/profile")} className="gap-2">
            <UserIcon className="w-4 h-4" />
            Ver Meu Perfil
          </Button>
        </div>
      </div>
    </div>
  );
}
