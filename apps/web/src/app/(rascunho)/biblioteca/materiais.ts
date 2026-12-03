export const materias = [
  {
    slug: "portugues", nome: "Português", tema: "Trovadorismo",
    descricao: "Conheça a poesia medieval e os diferentes tipos de cantiga.",
    fontes: [
      { titulo: "Trovadorismo", instituicao: "Brasil Escola", descricao: "Contexto histórico, características e tipos de cantigas.", url: "https://brasilescola.uol.com.br/literatura/trovadorismo.htm" },
      { titulo: "Poesia trovadoresca", instituicao: "RTP Ensina", descricao: "Um panorama das cantigas de amor, amigo, escárnio e maldizer.", url: "https://ensina.rtp.pt/explicador/poesia-trovadoresca/" },
      { titulo: "Cantigas medievais galego-portuguesas", instituicao: "NOVA FCSH · Projeto Littera", descricao: "Explore cantigas, autores, manuscritos e músicas medievais.", url: "https://cantigas.fcsh.unl.pt/" },
      { titulo: "Algumas notas sobre a base de dados Cantigas Medievais Galego-Portuguesas", instituicao: "Revista Medievalista · NOVA FCSH", descricao: "Artigo acadêmico sobre a base de dados e seus recursos.", url: "https://revistas.fcsh.unl.pt/medievalista/article/view/1014" },
    ],
  },
  {
    slug: "programacao", nome: "Programação", tema: "Python básico",
    descricao: "Dê os primeiros passos na linguagem Python.",
    fontes: [
      { titulo: "O tutorial do Python", instituicao: "Documentação oficial do Python", descricao: "Introdução à linguagem para quem já conhece conceitos básicos de programação.", url: "https://docs.python.org/pt-br/3/tutorial/" },
      { titulo: "Introdução à programação de Python: conceitos básicos", instituicao: "Microsoft Learn", descricao: "Primeiros códigos, variáveis, dados e funções.", url: "https://learn.microsoft.com/pt-br/training/paths/get-started-with-python-fundamentals/" },
      { titulo: "Introdução à programação de Python: criação de programas", instituicao: "Microsoft Learn", descricao: "Roteiro de aprendizagem para criar programas em Python.", url: "https://learn.microsoft.com/pt-br/training/paths/get-started-with-python-programs/" },
      { titulo: "Python para iniciantes", instituicao: "Python.org", descricao: "Orientações para começar a aprender e instalar o Python.", url: "https://www.python.org/about/gettingstarted/", detalhe: "Em inglês" },
    ],
  },
  {
    slug: "matematica", nome: "Matemática", tema: "Fórmula de Bhaskara",
    descricao: "Aprenda sobre equações do segundo grau e suas soluções.",
    fontes: [
      { titulo: "Equações do segundo grau", instituicao: "Portal da OBMEP · IMPA", descricao: "Videoaulas, exercícios e materiais sobre equações do segundo grau.", url: "https://portaldaobmep.impa.br/index.php/modulo/ver?modulo=25" },
      { titulo: "Equações do segundo grau: resultados básicos", instituicao: "Portal da OBMEP · IMPA", descricao: "Material teórico com exemplos e resolução de equações.", url: "https://portaldaobmep.impa.br/uploads/material_teorico/t2a8ww10xggkc.pdf", detalhe: "PDF" },
      { titulo: "Material de matemática: equações do segundo grau", instituicao: "Portal do Professor · MEC", descricao: "Atividades e orientações para o ensino de equações e da fórmula de Bhaskara.", url: "https://portaldoprofessor.mec.gov.br/storage/materiais/0000011651.pdf#page=186", detalhe: "PDF · material para professores" },
    ],
  },
  {
    slug: "historia", nome: "História", tema: "Revolução Industrial",
    descricao: "Entenda as transformações no trabalho, na economia e na sociedade.",
    fontes: [
      { titulo: "Primeira Revolução Industrial", instituicao: "FFLCH · Universidade de São Paulo", descricao: "As transformações sociais e econômicas da primeira industrialização.", url: "https://www.fflch.usp.br/170112" },
      { titulo: "O que foi e quando começou a Revolução Industrial?", instituicao: "National Geographic Brasil", descricao: "Uma introdução às origens e ao processo da Revolução Industrial.", url: "https://www.nationalgeographicbrasil.com/historia/2024/12/o-que-foi-e-quando-comecou-a-revolucao-industrial" },
      { titulo: "A primeira fase da industrialização", instituicao: "RTP Ensina", descricao: "Energia a vapor, mudanças sociais e o início da industrialização na Inglaterra.", url: "https://ensina.rtp.pt/explicador/a-primeira-fase-da-industrializacao/" },
      { titulo: "As origens da ideia de Revolução Industrial", instituicao: "OpenLearn · The Open University", descricao: "Uma análise da origem do conceito de Revolução Industrial.", url: "https://www.open.edu/openlearn/history-the-arts/history/social-economic-history/the-origins-the-idea-the-industrial-revolution", detalhe: "Em inglês" },
    ],
  },
] satisfies { slug: string; nome: string; tema: string; descricao: string; fontes: { titulo: string; instituicao: string; descricao: string; url: string; detalhe?: string }[] }[];
