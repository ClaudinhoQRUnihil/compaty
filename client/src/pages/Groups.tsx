import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, Users, Plus, Search } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

interface Group {
  id: number;
  name: string;
  description: string;
  memberCount: number;
  category: string;
  minCompatibility?: number;
  isMember?: boolean;
}

// Dados de exemplo
const EXAMPLE_GROUPS: Group[] = [
  {
    id: 1,
    name: "Amantes de Tecnologia",
    description: "Para quem ama inovação e tecnologia",
    memberCount: 234,
    category: "Profissional",
    minCompatibility: 60,
    isMember: true,
  },
  {
    id: 2,
    name: "Viajantes Aventureiros",
    description: "Compartilhamos experiências de viagem",
    memberCount: 156,
    category: "Pessoal",
    minCompatibility: 50,
    isMember: false,
  },
  {
    id: 3,
    name: "Leitores Apaixonados",
    description: "Discussões sobre livros e literatura",
    memberCount: 89,
    category: "Pessoal",
    minCompatibility: 55,
    isMember: true,
  },
  {
    id: 4,
    name: "Empreendedores",
    description: "Rede de empreendedores e startups",
    memberCount: 312,
    category: "Profissional",
    minCompatibility: 70,
    isMember: false,
  },
  {
    id: 5,
    name: "Fitness & Saúde",
    description: "Dicas de exercício e bem-estar",
    memberCount: 445,
    category: "Pessoal",
    minCompatibility: 50,
    isMember: true,
  },
  {
    id: 6,
    name: "Fotógrafos Profissionais",
    description: "Compartilhamento de técnicas e portfólio",
    memberCount: 78,
    category: "Profissional",
    minCompatibility: 75,
    isMember: false,
  },
];

export default function Groups() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [memberGroups, setMemberGroups] = useState(
    EXAMPLE_GROUPS.filter((g) => g.isMember).map((g) => g.id)
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Você precisa estar autenticado</p>
        </Card>
      </div>
    );
  }

  // Filtrar grupos
  const filteredGroups = EXAMPLE_GROUPS.filter((group) => {
    const matchesSearch =
      searchTerm === "" ||
      group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      group.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Todas" || group.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ["Todas", ...Array.from(new Set(EXAMPLE_GROUPS.map((g) => g.category)))];

  const handleJoinGroup = (groupId: number) => {
    if (!memberGroups.includes(groupId)) {
      setMemberGroups([...memberGroups, groupId]);
    }
  };

  const handleViewGroup = (groupId: number) => {
    setLocation(`/group/${groupId}`);
  };

  const handleLeaveGroup = (groupId: number) => {
    setMemberGroups(memberGroups.filter((id) => id !== groupId));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar
            </Button>
            <h1 className="text-3xl font-bold text-foreground">👥 Grupos</h1>
          </div>

          <p className="text-muted-foreground mb-4">
            Você participa de {memberGroups.length} grupo{memberGroups.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="max-w-4xl mx-auto px-4 py-6 border-b border-border">
        <div className="space-y-4">
          {/* Busca */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar grupos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          {/* Filtro de categoria */}
          <div className="flex gap-2 flex-wrap">
            {categories.map((category) => (
              <Button
                key={category}
                size="sm"
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className={
                  selectedCategory === category ? "bg-cyan-400 text-black hover:bg-cyan-500" : ""
                }
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {filteredGroups.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredGroups.map((group) => {
              const isMember = memberGroups.includes(group.id);

              return (
                <Card key={group.id} className="p-6 hover:shadow-lg transition-all">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground text-lg">{group.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{group.description}</p>
                      </div>
                      <Badge variant="outline" className="text-cyan-600 border-cyan-400/50">
                        {group.category}
                      </Badge>
                    </div>

                    {/* Informações */}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{group.memberCount} membros</span>
                      </div>
                      {group.minCompatibility && (
                        <div className="flex items-center gap-1">
                          <span>Compatibilidade: {group.minCompatibility}%+</span>
                        </div>
                      )}
                    </div>

                    {/* Status */}
                    {isMember && (
                      <Badge className="w-fit bg-lime-400/20 text-lime-600 border-lime-400/50">
                        ✓ Membro
                      </Badge>
                    )}

                    {/* Ações */}
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      {isMember ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleLeaveGroup(group.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            Sair
                          </Button>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleViewGroup(group.id)}
                            className="bg-cyan-400 hover:bg-cyan-500 text-black"
                          >
                            Acessar
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleJoinGroup(group.id)}
                            className="gap-1.5 bg-lime-400 hover:bg-lime-500 text-black col-span-2"
                          >
                            <Plus className="w-4 h-4" />
                            Entrar no Grupo
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="text-4xl mb-4">🔍</div>
            <p className="text-lg font-semibold text-foreground mb-2">Nenhum grupo encontrado</p>
            <p className="text-muted-foreground mb-6">
              Tente ajustar seus filtros ou criar um novo grupo
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
