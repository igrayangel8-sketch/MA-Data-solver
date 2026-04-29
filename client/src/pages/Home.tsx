import { useAuth } from "@/_core/hooks/useAuth";
import { useTheme } from "@/contexts/ThemeContext";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CheckCircle2, Zap, BarChart3, Users, Rocket, Mail, Phone, MapPin, MessageCircle, Calendar } from "lucide-react";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submitBudgetMutation = trpc.budget.submit.useMutation();
  const { data: blogPosts } = trpc.blog.list.useQuery({ onlyPublished: true });
  // Testimonials query removed
  const [activeTab, setActiveTab] = useState("individual");
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const servicesIndividual = [
    { name: "Análise de Dados Simples", desc: "Organização de dados + insights básicos", price: "R$ 450" },
    { name: "Dashboard Gerencial", desc: "Painel visual com métricas principais", price: "R$ 700" },
    { name: "Relatório com Análises", desc: "Relatório com análises e recomendações", price: "R$ 550" },
    { name: "Automação de Processos", desc: "Automatização de tarefas e fluxos", price: "R$ 650" },
    { name: "Estruturação de Dados", desc: "Organização e limpeza de bases", price: "R$ 600" },
    { name: "Portfolio Digital", desc: "Portfolio visual profissional", price: "R$ 1.200" },
    { name: "Identidade Visual Básica", desc: "Logo simples + paleta + fontes", price: "R$ 900" },
    { name: "Edição de Imagens", desc: "Melhoria de fotos e cenários", price: "R$ 950" },
    { name: "Consultoria Estratégica", desc: "Consultoria personalizada", price: "R$ 120/h" },
    { name: "Gestão de Tráfego Pago", desc: "Gestão mensal de campanhas", price: "R$ 1.500+/mês" },
    { name: "Gestão de Redes Sociais", desc: "Criação e engajamento mensal", price: "R$ 800-1.500/mês" },
    { name: "Auditoria Digital Completa", desc: "Análise de presença digital", price: "R$ 600-800" },
  ];

  const packages = [
    {
      name: "Pacote Base de Dados",
      desc: "Análise simples + relatório",
      price: "R$ 900",
      features: ["Análise de dados", "Relatório básico", "1 revisão"],
    },
    {
      name: "Pacote Dashboard",
      desc: "Dashboard + estruturação",
      price: "R$ 1.250",
      features: ["Dashboard gerencial", "Estruturação de dados", "Suporte 30 dias"],
    },
    {
      name: "Pacote Análise Estratégica",
      desc: "Análise completa + dashboard + relatório",
      price: "R$ 3.200",
      features: ["Análise profunda", "Dashboard customizado", "Recomendações estratégicas", "Suporte 60 dias"],
    },
    {
      name: "Pacote Presença Digital",
      desc: "Portfolio + identidade + redes",
      price: "R$ 3.500-4.500",
      features: ["Portfolio digital", "Identidade visual", "Setup redes sociais", "Treinamento"],
    },
    {
      name: "Pacote Crescimento Comercial",
      desc: "Tráfego pago + análise + estratégia",
      price: "R$ 2.500-3.200",
      features: ["Gestão de tráfego", "Análise de dados", "Estratégia de conversão", "Relatório mensal"],
    },
    {
      name: "Assessoria Mensal",
      desc: "Suporte contínuo e otimizações",
      price: "R$ 4.000-5.200/mês",
      features: ["Gestão completa", "Suporte prioritário", "Otimizações mensais", "Relatórios detalhados"],
    },
  ];

  const businessTypes = [
    {
      title: "Salões de Beleza",
      icon: "💇",
      desc: "Atraia mais clientes, gerencie agendamentos e construa fidelização",
      services: ["Gestão de Clientes", "Tráfego Pago", "Redes Sociais", "Análise de Vendas"],
      package: "Pacote Atração de Clientes",
    },
    {
      title: "Lojas de Roupas",
      icon: "👗",
      desc: "Aumente vendas, otimize estoque e fortaleça sua marca",
      services: ["Análise de Vendas", "E-commerce Setup", "Estratégia de Promoção", "Presença Digital"],
      package: "Pacote Crescimento Comercial",
    },
    {
      title: "Sex Shops & Similares",
      icon: "🛍️",
      desc: "Presença digital discreta, tráfego qualificado e análise de dados",
      services: ["Tráfego Pago", "Presença Digital", "Análise de Dados", "Consultoria"],
      package: "Pacote Presença Digital",
    },
  ];

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Limpar erro do campo quando o usuário começa a digitar
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string) => {
    if (!phone) return true; // Campo opcional
    const phoneRegex = /^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    // Validar nome
    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "Nome deve ter pelo menos 3 caracteres";
    }

    // Validar email
    if (!formData.email.trim()) {
      newErrors.email = "Email é obrigatório";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Email inválido. Use o formato: seu@email.com";
    }

    // Validar telefone (opcional, mas se preenchido deve ser válido)
    if (formData.phone && !validatePhone(formData.phone)) {
      newErrors.phone = "Telefone inválido. Use o formato: (11) 99999-9999";
    }

    // Validar serviço
    if (!formData.service) {
      newErrors.service = "Selecione um serviço";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("❌ Por favor, corrija os erros no formulário");
      return;
    }

    try {
      await submitBudgetMutation.mutateAsync({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        service: formData.service,
        message: formData.message,
      });
      toast.success("✅ Orçamento solicitado com sucesso! Você receberá um email em breve.");
      setFormData({ name: "", email: "", phone: "", service: "", message: "" });
      setErrors({});
    } catch (error) {
      toast.error("❌ Erro ao enviar orçamento. Tente novamente.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* WhatsApp Floating Button */}
      <a
        href="https://wa.me/5513997023173" // Número atualizado
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center"
        title="Fale conosco no WhatsApp"
      >
        <MessageCircle className="w-6 h-6 fill-current" />
      </a>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center overflow-hidden border border-primary/20">
              <img 
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663361446998/JhVMteaqaTgcYakN.PNG" 
                alt="MA Data Solver Logo" 
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h1 className="text-lg font-bold text-primary">MA Data Solver</h1>
              <p className="text-xs text-muted-foreground">Maria Alkimim</p>
            </div>
          </div>
          <nav className="hidden md:flex gap-8">
            <a href="#about" className="text-foreground hover:text-primary transition">Sobre</a>
            <a href="#services" className="text-foreground hover:text-primary transition">Serviços</a>
            <a href="#packages" className="text-foreground hover:text-primary transition">Pacotes</a>
            <a href="#contact" className="text-foreground hover:text-primary transition">Contato</a>
          </nav>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-full"
            >
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </Button>
            <Button className="bg-secondary hover:bg-orange-600 text-white" onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>Solicitar Orçamento</Button>
          </div>
        </div>
      </header>

      {/* About Section */}
      <section id="about" className="py-20 bg-background">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-secondary/20 rounded-full blur-2xl"></div>
              <img 
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800" 
                alt="Nossa Missão" 
                className="rounded-2xl shadow-xl relative z-10"
              />
            </div>
            <div>
              <Badge className="mb-4 bg-primary/10 text-primary border-none">Nossa História</Badge>
              <h2 className="text-4xl font-bold text-foreground mb-6 leading-tight">
                MA Data Solver: Onde o seu crescimento <span className="text-primary">começa de verdade</span>.
              </h2>
              <div className="space-y-4 text-lg text-muted-foreground leading-relaxed">
                <p>
                  A MA Data Solver não nasceu em grandes escritórios, mas da observação real das dificuldades que o pequeno empreendedor enfrenta todos os dias. Sabemos que, no início, cada centavo conta e cada decisão pode ser o diferencial entre estagnar ou prosperar.
                </p>
                <p>
                  Nossa missão é democratizar a inteligência de dados. Acreditamos que você não precisa ser uma multinacional para ter acesso a estratégias de marketing de alto nível e análises que realmente trazem ROI. Nascemos para ser o braço direito de quem está começando, transformando números complexos em ações simples que colocam dinheiro no seu bolso.
                </p>
                <p className="font-semibold text-foreground">
                  Não somos apenas consultores; somos parceiros da sua jornada. Porque sabemos que o seu sucesso é o que move a nossa história.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary to-blue-900 text-white py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-72 h-72 bg-secondary rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-20 w-96 h-96 bg-accent rounded-full blur-3xl"></div>
        </div>
        <div className="container relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Transforme Dados em <span className="text-secondary">Crescimento</span>
              </h2>
              <p className="text-xl text-blue-100 mb-8">
                Análise de dados, marketing digital e estratégia para pequenos negócios que querem crescer de verdade.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="bg-secondary hover:bg-orange-600 text-white" onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>
                  Começar Agora <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" onClick={() => window.open('https://wa.me/5513997023173', '_blank')}>
                  <Calendar className="mr-2 w-5 h-5" /> Agendar Consultoria
                </Button>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" onClick={() => document.getElementById('blog')?.scrollIntoView({ behavior: 'smooth' })}>
                  <Zap className="mr-2 w-5 h-5" /> Ver Dicas de Negócio
                </Button>
              </div>
              <div className="mt-12 grid grid-cols-3 gap-6">
                <div>
                  <div className="text-3xl font-bold text-secondary">100+</div>
                  <p className="text-blue-200">Clientes Atendidos</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-accent">128%</div>
                  <p className="text-blue-200">Crescimento Médio</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-secondary">3+</div>
                  <p className="text-blue-200">Anos de Experiência</p>
                </div>
              </div>
            </div>
            <div className="hidden md:block">
              <img 
                src="https://d2xsxph8kpxj0f.cloudfront.net/310519663536768386/3A8hoTbUv4P8VwTZpdPuW6/hero-data-analytics-MxtUFSAK9SGTTAgHdL9eRn.webp" 
                alt="Dashboard de Análise" 
                className="w-full rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">Serviços Profissionais</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Soluções completas de análise de dados, marketing digital e estratégia para seu negócio
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicesIndividual.map((service, idx) => (
              <Card key={idx} className="p-6 border border-border card-hover">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Zap className="w-6 h-6 text-primary" />
                  </div>
                  <span className="text-secondary font-bold text-lg">{service.price}</span>
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">{service.name}</h3>
                <p className="text-muted-foreground">{service.desc}</p>
              </Card>
            ))}
          </div>

          <div className="mt-12 p-8 bg-muted rounded-lg border border-border">
            <h3 className="text-xl font-bold text-foreground mb-4">💡 Alguns serviços podem ser terceirizados</h3>
            <p className="text-foreground mb-4">
              Oferecemos flexibilidade para terceirizar serviços como edição de vídeos, criação de conteúdo, desenvolvimento de sites e gestão especializada de tráfego pago. Isso permite reduzir custos operacionais mantendo qualidade profissional.
            </p>
            <p className="text-muted-foreground">
              Consulte-nos sobre opções de terceirização e custos adicionais.
            </p>
          </div>
        </div>
      </section>

      {/* Business Types Section */}
      <section id="business" className="py-20 bg-muted">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">Soluções por Tipo de Negócio</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Serviços customizados para salões, lojas de roupas, sex shops e outros pequenos negócios
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {businessTypes.map((business, idx) => (
              <Card key={idx} className="p-8 bg-white border border-border card-hover">
                <div className="text-5xl mb-4">{business.icon}</div>
                <h3 className="text-2xl font-bold text-foreground mb-2">{business.title}</h3>
                <p className="text-muted-foreground mb-6">{business.desc}</p>
                <div className="space-y-2 mb-6">
                  {business.services.map((service, sidx) => (
                    <div key={sidx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      <span className="text-foreground">{service}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-6 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-3">Recomendado:</p>
                  <p className="font-bold text-primary">{business.package}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Packages Section */}
      <section id="packages" className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">Pacotes de Serviços</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Combinações estratégicas com melhor relação custo-benefício
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg, idx) => (
              <Card key={idx} className={`p-8 border-2 card-hover ${idx === 2 ? 'border-secondary bg-orange-50' : 'border-border'}`}>
                {idx === 2 && (
                  <div className="mb-4 inline-block bg-secondary text-white px-3 py-1 rounded-full text-sm font-bold">
                    Mais Popular
                  </div>
                )}
                <h3 className="text-xl font-bold text-foreground mb-2">{pkg.name}</h3>
                <p className="text-muted-foreground mb-4">{pkg.desc}</p>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-primary">{pkg.price}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {pkg.features.map((feature, fidx) => (
                    <li key={fidx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0" />
                      <span className="text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button className={`w-full ${idx === 2 ? 'bg-secondary hover:bg-orange-600' : 'bg-primary hover:bg-blue-800'} text-white`} onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>
                  Contratar Pacote
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-blue-900 text-white">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <img 
                src="https://d2xsxph8kpxj0f.cloudfront.net/310519663536768386/3A8hoTbUv4P8VwTZpdPuW6/services-illustration-c2LEpteY7Ui8FmUiCzNwnM.webp" 
                alt="Serviços" 
                className="w-full rounded-lg"
              />
            </div>
            <div>
              <h2 className="text-4xl font-bold mb-8">Por que escolher a MA Data Solver?</h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">Dados que Falam</h3>
                    <p className="text-blue-100">Análises profundas que transformam números em decisões inteligentes</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">Foco em Pequenos Negócios</h3>
                    <p className="text-blue-100">Entendemos seus desafios e oferecemos soluções acessíveis</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                    <Rocket className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">Resultados Comprovados</h3>
                    <p className="text-blue-100">Crescimento médio de 128% em clientes que implementam nossas estratégias</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="container">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-foreground mb-4">Solicitar Orçamento</h2>
              <p className="text-xl text-muted-foreground">
                Preencha o formulário abaixo e você receberá um orçamento personalizado por email
              </p>
            </div>

            <Card className="p-8 border border-border">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2">Nome *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      placeholder="Seu nome"
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.name ? 'border-red-500 focus:ring-red-500' : 'border-border focus:ring-primary'
                      }`}
                      required
                    />
                    {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2">Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleFormChange}
                      placeholder="seu@email.com"
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.email ? 'border-red-500 focus:ring-red-500' : 'border-border focus:ring-primary'
                      }`}
                      required
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2">Telefone/WhatsApp</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleFormChange}
                      placeholder="(11) 99999-9999"
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.phone ? 'border-red-500 focus:ring-red-500' : 'border-border focus:ring-primary'
                      }`}
                    />
                    {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2">Serviço de Interesse *</label>
                    <select
                      name="service"
                      value={formData.service}
                      onChange={handleFormChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.service ? 'border-red-500 focus:ring-red-500' : 'border-border focus:ring-primary'
                      }`}
                      required
                    >
                      <option value="">Selecione um serviço</option>
                      {servicesIndividual.map((service, idx) => (
                        <option key={idx} value={service.name}>{service.name}</option>
                      ))}
                    </select>
                    {errors.service && <p className="text-red-500 text-sm mt-1">{errors.service}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-2">Mensagem</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleFormChange}
                    placeholder="Conte-nos sobre seu negócio e necessidades..."
                    rows={4}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full bg-secondary hover:bg-orange-600 text-white text-lg">
                  Enviar Solicitação de Orçamento
                </Button>
              </form>
            </Card>

            <div className="mt-12 grid md:grid-cols-3 gap-8">
            <Card className="p-8 text-center border border-border card-hover">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Email</h3>
              <p className="text-muted-foreground">contato.madata@outlook.com</p>
              <p className="text-xs text-muted-foreground mt-2">Responderemos em até 24h</p>
            </Card>
              <Card className="p-8 text-center border border-border card-hover">
                <div className="w-16 h-16 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-8 h-8 text-secondary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">WhatsApp</h3>
                <p className="text-muted-foreground">(13) 99702-3173</p>
              </Card>
              <Card className="p-8 text-center border border-border card-hover">
                <div className="w-16 h-16 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Localização</h3>
                <p className="text-muted-foreground">São Paulo, SP</p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Depoimentos Removida */}

      {/* Blog Section */}
      <section id="blog" className="py-20 bg-background">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Insights & Estratégia</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Dicas e análises para ajudar seu pequeno negócio a crescer.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {blogPosts?.map((post, idx) => (
              <Card key={idx} className="overflow-hidden border border-border card-hover">
                <div className="p-6">
                  <h3 className="text-xl font-bold text-foreground mb-2">{post.title}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{post.excerpt}</p>
                  <Button 
                    variant="link" 
                    className="p-0 text-primary hover:text-secondary"
                    onClick={() => setSelectedPost(post)}
                  >
                    Ler mais <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </Card>
            )) || (
              <p className="text-center col-span-3 text-muted-foreground">Carregando posts...</p>
            )}
          </div>
        </div>
      </section>

      {/* Blog Post Modal */}
      <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-primary mb-2">
              {selectedPost?.title}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Insights Estratégicos para seu Negócio
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 text-foreground leading-relaxed space-y-4">
            {selectedPost?.content.split('\n').map((paragraph: string, i: number) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-8 pt-6 border-t border-border">
            <Button onClick={() => setSelectedPost(null)} className="w-full">
              Fechar Leitura
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Privacy Policy Modal */}
      <Dialog open={showPrivacy} onOpenChange={setShowPrivacy}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-primary mb-2">
              Privacidade e Termos de Uso
            </DialogTitle>
          </DialogHeader>
          <div className="mt-6 text-foreground leading-relaxed space-y-4 text-sm">
            <section>
              <p className="font-bold text-primary">1. Política de Privacidade</p>
              <p>Na MA Data Solver, a privacidade e a segurança dos seus dados são nossa prioridade absoluta. Tratamos todas as informações coletadas com o mais alto rigor ético e técnico, em total conformidade com a Lei Geral de Proteção de Dados (LGPD).</p>
              <p className="mt-2">Os dados fornecidos em nossos formulários de orçamento (nome, email, telefone) são utilizados exclusivamente para fins de contato comercial e elaboração de propostas personalizadas. Nunca compartilhamos, vendemos ou alugamos suas informações para terceiros.</p>
            </section>
            
            <section>
              <p className="font-bold text-primary">2. Termos de Uso</p>
              <p>Ao acessar este site, você concorda em cumprir estes termos de serviço, todas as leis e regulamentos aplicáveis. O conteúdo deste site, incluindo textos e estratégias, é de propriedade da MA Data Solver e destina-se ao uso informativo e consultivo.</p>
            </section>

            <section>
              <p className="font-bold text-primary">3. Segurança e Armazenamento</p>
              <p>Utilizamos infraestrutura de ponta com criptografia de dados para garantir que suas informações estejam protegidas contra acessos não autorizados. Nossos sistemas são monitorados constantemente para prevenir qualquer tipo de vulnerabilidade.</p>
            </section>
            
            <section>
              <p className="font-bold text-primary">4. Seus Direitos</p>
              <p>Você tem o direito de solicitar, a qualquer momento, o acesso, a correção ou a exclusão definitiva dos seus dados de nossa base. Para isso, basta entrar em contato através do email contato.madata@outlook.com.</p>
            </section>
            
            <section>
              <p className="font-bold text-primary">5. Consentimento</p>
              <p>Ao utilizar nosso site e solicitar um orçamento, você concorda com o processamento de seus dados conforme descrito nesta política. Nosso objetivo é construir uma relação de confiança e transparência com cada empreendedor parceiro.</p>
            </section>
          </div>
          <div className="mt-8 pt-6 border-t border-border">
            <Button onClick={() => setShowPrivacy(false)} className="w-full">
              Entendido
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="bg-foreground text-white py-12">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-black rounded flex items-center justify-center overflow-hidden border border-white/10">
                  <img 
                    src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663361446998/JhVMteaqaTgcYakN.PNG" 
                    alt="MA Data Solver Logo" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-bold">MA Data Solver</h3>
              </div>
              <p className="text-gray-400">Análise de dados e estratégia para pequenos negócios</p>
            </div>
<div>
              <h4 className="font-bold mb-4">Navegação</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#about" className="hover:text-white transition">Sobre Nós</a></li>
                <li><a href="#services" className="hover:text-white transition">Serviços</a></li>
                <li><a href="#contact" className="hover:text-white transition">Contato</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <button 
                    type="button" 
                    onClick={(e) => {
                      e.preventDefault();
                      setShowPrivacy(true);
                    }} 
                    className="hover:text-white transition text-left bg-transparent border-none p-0 cursor-pointer outline-none"
                  >
                    Privacidade e Termos
                  </button>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center text-gray-400">
            <p>&copy; 2025 MA Data Solver. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
