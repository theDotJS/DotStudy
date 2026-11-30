# Demonstração no GitHub Pages

O endereço principal abre a exportação estática em `demo/`, gerada a partir de `apps/web`. A demonstração usa dados de exemplo no navegador; não acessa API, banco ou OpenAI. O progresso exibido é ilustrativo e não é salvo. Os exercícios e a correção também são exemplos locais. A trilha aparece pronta no DotChat para permitir a apresentação do mapa.

Para atualizar a demonstração depois de modificar as telas, instale as dependências de `apps/web` e gere a exportação com `NEXT_PUBLIC_DEMO=true npm --prefix apps/web run build` (no PowerShell: `$env:NEXT_PUBLIC_DEMO="true"; npm --prefix apps/web run build`). Substitua o conteúdo de `demo/` pelo conteúdo de `apps/web/out/`, confira as telas e envie essas alterações ao GitHub. A configuração de demonstração usa o caminho `/DotStudy/demo` e não altera a execução normal sem essa variável.
