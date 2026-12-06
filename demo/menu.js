/* ============================================================
   DEMO — negocio FICTICIO. No corresponde a ningún local real.
   Con demo: true, la carta NUNCA abre WhatsApp: solo muestra
   en pantalla cómo le llegaría el pedido al local.
   ============================================================ */
window.NEGOCIO = {
  demo: true,
  nombre: "El Fogón de Barrio",
  rubro: "Rotisería · Pastas · Minutas",
  whatsapp: "",                         // vacío a propósito: la demo no tiene número
  direccion: "Calle Ficticia 123",
  zonaEnvio: "Envíos hasta 20 cuadras",
  costoEnvio: 1500,
  alias: "alias.de.ejemplo",
  moneda: "$",
  // horarios: día 0 = domingo ... 6 = sábado ; ["HH:MM","HH:MM"]
  horarios: {
    0: [["11:30", "15:00"], ["19:30", "23:30"]],
    1: [],
    2: [["11:30", "15:00"], ["19:30", "23:30"]],
    3: [["11:30", "15:00"], ["19:30", "23:30"]],
    4: [["11:30", "15:00"], ["19:30", "23:30"]],
    5: [["11:30", "15:00"], ["19:30", "00:30"]],
    6: [["11:30", "15:00"], ["19:30", "00:30"]]
  },
  actualizado: "06/12/2026",
  creditos: "",
  categorias: [
    { nombre: "Promos", items: [
      { n: "Promo Familiar", d: "Pollo entero + papas fritas grandes + gaseosa 1,5 L", p: 18900, tag: "Más pedido" },
      { n: "Promo Milanesas", d: "4 milanesas napolitanas + puré o papas", p: 21500 },
      { n: "Promo Pastas", d: "2 porciones de sorrentinos + salsa a elección", p: 12800 }
    ]},
    { nombre: "Rotisería", items: [
      { n: "Pollo al spiedo entero", d: "Con chimichurri casero", p: 11500 },
      { n: "Medio pollo al spiedo", d: "", p: 6200 },
      { n: "Matambre a la pizza", d: "Porción para 2", p: 9800 },
      { n: "Tarta de jamón y queso", d: "Entera, 8 porciones", p: 8900 }
    ]},
    { nombre: "Minutas", items: [
      { n: "Milanesa napolitana con fritas", d: "De ternera, con jamón, queso y salsa", p: 9400 },
      { n: "Suprema a la suiza con puré", d: "", p: 9100 },
      { n: "Hamburguesa completa", d: "Lechuga, tomate, huevo, jamón y queso + fritas", p: 8200 }
    ]},
    { nombre: "Pastas", items: [
      { n: "Sorrentinos de jamón y queso", d: "Porción, con salsa a elección", p: 7400 },
      { n: "Ñoquis de papa", d: "Porción, con salsa a elección", p: 6200 },
      { n: "Lasagna de verdura", d: "", p: 8600 }
    ]},
    { nombre: "Guarniciones", items: [
      { n: "Papas fritas grandes", d: "", p: 4800 },
      { n: "Puré de papas", d: "", p: 3600 },
      { n: "Ensalada mixta", d: "Lechuga, tomate y cebolla", p: 3200 }
    ]},
    { nombre: "Bebidas y postres", items: [
      { n: "Gaseosa 1,5 L", d: "", p: 3900 },
      { n: "Agua mineral 1,5 L", d: "", p: 2400 },
      { n: "Flan casero con dulce de leche", d: "", p: 3800 },
      { n: "Budín de pan", d: "", p: 3500, agotado: true }
    ]}
  ]
};
