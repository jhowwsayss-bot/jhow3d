/* ============================================================
   TUTORIAIS — para adicionar um tutorial novo:
   1) suba a pasta dele em tutoriais/<nome>/ (com index.html)
   2) copie um bloco abaixo e preencha. Só isso.
   ============================================================ */
const TUTORIAIS = [
  {
    titulo: "Cabeça 3D no Blender + IA",
    resumo: "Anime um rosto no Blender com o DA Rig, grave a viewport e transforme em uma cabeça realista com IA. 9 passos e todos os prompts para copiar.",
    meta: "9 passos · Blender · Claude · Higgsfield",
    capa: "tutoriais/blender-head/media/poster_resultado.jpg",
    href: "tutoriais/blender-head/index.html"
  }
];

(function () {
  const box = document.getElementById("tut-cards");
  if (!box) return;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  TUTORIAIS.forEach((t) => {
    const a = el("a", "tut-card"); a.href = t.href;
    const img = el("img"); img.src = t.capa; img.alt = ""; img.loading = "lazy";
    const d = el("div");
    d.append(el("small", null, t.meta), el("strong", null, t.titulo), el("p", null, t.resumo), el("em", null, "Abrir tutorial ↗"));
    a.append(img, d);
    box.append(a);
  });
  const soon = el("div", "tut-card soon", "Novos tutoriais entram aqui.");
  box.append(soon);
})();
