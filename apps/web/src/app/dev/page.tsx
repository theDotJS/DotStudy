import Link from "next/link";

// Indice temporario de desenvolvimento, em /dev. Nao e tela do produto.
// A raiz (/) manda para o mapa, que manda para o login quem nao entrou.
export default function Home() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">DotStudy</h1>
      <p className="mt-2 text-sm opacity-70">Indice de desenvolvimento. Nao e tela do produto.</p>

      <h2 className="mt-8 text-xl font-semibold">Rotas do app</h2>
      <p className="text-sm opacity-70">MVP, ligadas a API.</p>
      <ul className="mt-2 list-disc pl-6">
        <li>
          <Link href="/login">/login</Link>
        </li>
        <li>
          <Link href="/cadastro">/cadastro</Link>
        </li>
        <li>
          <Link href="/mapa">/mapa</Link>
        </li>
        <li>
          <Link href="/nivel/1">/nivel/[id]</Link>
        </li>
      </ul>

      <h2 className="mt-8 text-xl font-semibold">Telas do rascunho fora do MVP</h2>
      <p className="text-sm opacity-70">Visual do rascunho de design, com dados de exemplo.</p>
      <ul className="mt-2 list-disc pl-6">
        <li>
          <Link href="/perfil">/perfil</Link>
        </li>
        <li>
          <Link href="/dotchat">/dotchat</Link>
        </li>
        <li>
          <Link href="/biblioteca">/biblioteca</Link> e <Link href="/biblioteca/matematica">/biblioteca/matematica</Link>
        </li>
        <li>
          <Link href="/provas">/provas</Link> e <Link href="/provas/exatas">/provas/exatas</Link>
        </li>
        <li>
          <Link href="/configuracoes">/configuracoes</Link> e{" "}
          <Link href="/configuracoes/notificacoes">/configuracoes/notificacoes</Link>
        </li>
        <li>
          <Link href="/em-construcao">/em-construcao</Link>
        </li>
      </ul>

      <h2 className="mt-8 text-xl font-semibold">Prototipos em HTML</h2>
      <p className="text-sm opacity-70">
        Em uso ate o HTML final existir. Ver public/prototipos/LEIA-ME.md
      </p>
      <ul className="mt-2 list-disc pl-6">
        <li>
          <a href="/prototipos/login/login.html">Login</a>
        </li>
        <li>
          <a href="/prototipos/menu/menu.html">Home</a>
        </li>
        <li>
          <a href="/prototipos/perfil/perfil.html">Perfil</a>
        </li>
        <li>
          <a href="/prototipos/chat/chat.html">DotChat</a>
        </li>
        <li>
          <a href="/prototipos/library/library.html">Biblioteca</a>
        </li>
        <li>
          <a href="/prototipos/mapa/mapa.html">Mapa de Níveis (mockup, já implementado em /mapa)</a>
        </li>
      </ul>
    </main>
  );
}
