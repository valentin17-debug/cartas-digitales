(function () {
  "use strict";
  var N = window.NEGOCIO;
  if (!N) { return; }
  var $ = function (id) { return document.getElementById(id); };
  var CLAVE = "pedido:" + N.nombre;
  var pedido = {}; // clave "c-i" -> cantidad
  var DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

  function plata(v) { return N.moneda + Math.round(v).toLocaleString("es-AR"); }
  function esc(s) {
    return String(s || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function min(hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; }

  function abierto(ahora) {
    var d = ahora.getDay(), m = ahora.getHours() * 60 + ahora.getMinutes();
    function dentro(rangos, extra) {
      return (rangos || []).some(function (r) {
        var a = min(r[0]), b = min(r[1]);
        if (b <= a) b += 1440; // cierra pasada la medianoche
        return m + extra >= a && m + extra < b;
      });
    }
    return dentro(N.horarios[d], 0) || dentro(N.horarios[(d + 6) % 7], 1440);
  }

  // ---------- pedido guardado (si el cliente recarga, no lo pierde) ----------
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(pedido)); } catch (e) {} }
  function cargar() {
    try {
      var p = JSON.parse(localStorage.getItem(CLAVE) || "{}");
      Object.keys(p).forEach(function (k) { if (item(k) && !item(k).agotado && p[k] > 0) pedido[k] = p[k]; });
    } catch (e) {}
  }

  function cabecera() {
    document.title = N.nombre + " · Carta y pedidos";
    $("nombre").textContent = N.nombre;
    $("rubro").textContent = N.rubro;
    $("logo").textContent = N.nombre.split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase();
    $("direccion").textContent = "📍 " + N.direccion;
    $("envio").textContent = "🛵 " + N.zonaEnvio + (N.costoEnvio ? " · " + plata(N.costoEnvio) : "");
    $("actualizado").textContent = N.actualizado;
    $("demo").hidden = !N.demo;
    // Créditos: solo texto + enlace https (nada de HTML libre)
    if (N.creditos && N.creditos.texto) {
      var c = $("creditos");
      if (/^https:\/\//.test(N.creditos.url || "")) {
        var a = document.createElement("a");
        a.href = N.creditos.url; a.rel = "noopener"; a.target = "_blank";
        a.textContent = N.creditos.texto;
        c.appendChild(a);
      } else { c.textContent = N.creditos.texto; }
    }
    var ab = abierto(new Date());
    var e = $("estado");
    e.textContent = ab ? "● Abierto ahora" : "● Cerrado ahora";
    e.classList.add(ab ? "si" : "no");
    $("avisoCerrado").hidden = ab;
    var hoy = new Date().getDay(), li = "";
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      var r = N.horarios[d] || [];
      li += '<li' + (d === hoy ? ' class="hoy"' : "") + "><span>" + DIAS[d] + "</span><span>" +
        (r.length ? r.map(function (x) { return x[0] + " a " + x[1]; }).join(" y ") : "Cerrado") + "</span></li>";
    });
    $("listaHorarios").innerHTML = li;
  }

  function carta() {
    var tabs = "", html = "";
    N.categorias.forEach(function (c, ci) {
      var id = "cat" + ci;
      tabs += '<a href="#' + id + '" data-id="' + id + '">' + esc(c.nombre) + "</a>";
      html += '<section id="' + id + '"><h2>' + esc(c.nombre) + "</h2>";
      c.items.forEach(function (it, ii) {
        var k = ci + "-" + ii;
        html += '<article class="item' + (it.agotado ? " agotado" : "") + '">' +
          '<div class="info"><h3>' + esc(it.n) +
          (it.tag ? ' <span class="tag">' + esc(it.tag) + "</span>" : "") + "</h3>" +
          (it.d ? "<p>" + esc(it.d) + "</p>" : "") +
          '<p class="precio">' + plata(it.p) + "</p></div>" +
          (it.agotado ? '<span class="sin">Sin stock</span>' :
            '<div class="cant" data-k="' + k + '">' +
            '<button type="button" data-a="-" aria-label="Quitar ' + esc(it.n) + '">−</button>' +
            '<output aria-live="polite">0</output>' +
            '<button type="button" data-a="+" aria-label="Agregar ' + esc(it.n) + '">+</button></div>') +
          "</article>";
      });
      html += "</section>";
    });
    $("tabs").innerHTML = tabs;
    $("carta").innerHTML = html;
  }

  // Resalta la categoría visible en la barra de pestañas
  function seguirCategorias() {
    if (!("IntersectionObserver" in window)) return;
    var links = {};
    document.querySelectorAll("#tabs a").forEach(function (a) { links[a.dataset.id] = a; });
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(links).forEach(function (id) { links[id].classList.toggle("activa", id === en.target.id); });
        var a = links[en.target.id];
        if (a && a.scrollIntoView) a.parentNode.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    document.querySelectorAll("#carta section").forEach(function (s) { io.observe(s); });
  }

  function item(k) {
    var p = String(k).split("-"), c = N.categorias[+p[0]];
    return c && c.items[+p[1]];
  }

  function totales() {
    var cant = 0, sub = 0;
    Object.keys(pedido).forEach(function (k) { cant += pedido[k]; sub += pedido[k] * item(k).p; });
    return { cant: cant, sub: sub };
  }

  function esEnvio() {
    var r = document.querySelector('input[name="entrega"]:checked');
    return !!r && r.value === "Envío a domicilio";
  }
  function envio() { return esEnvio() ? (N.costoEnvio || 0) : 0; }

  function refrescar() {
    document.querySelectorAll(".cant").forEach(function (el) {
      el.querySelector("output").textContent = pedido[el.dataset.k] || 0;
      el.classList.toggle("activo", !!pedido[el.dataset.k]);
    });
    var t = totales();
    $("verPedido").hidden = t.cant === 0;
    $("cantTotal").textContent = t.cant;
    $("subTotal").textContent = plata(t.sub);
    var lis = "";
    Object.keys(pedido).forEach(function (k) {
      var it = item(k);
      lis += '<li><span class="ctrl" data-k="' + k + '"><button type="button" data-a="-" aria-label="Quitar">−</button><b>' + pedido[k] +
        '</b><button type="button" data-a="+" aria-label="Agregar">+</button></span><span class="nom">' + esc(it.n) +
        "</span><span>" + plata(pedido[k] * it.p) + "</span></li>";
    });
    if (envio()) lis += '<li><span class="ctrl"></span><span class="nom">Envío</span><span>' + plata(envio()) + "</span></li>";
    $("lista").innerHTML = lis;
    $("totalFinal").textContent = plata(t.sub + envio());
    guardar();
    if (t.cant === 0 && $("dlg").open) cerrarDlg();
  }

  function cambiar(k, delta) {
    var v = (pedido[k] || 0) + delta;
    if (v <= 0) delete pedido[k]; else pedido[k] = Math.min(v, 99);
    refrescar();
  }

  // <dialog> con respaldo para celulares viejos
  function abrirDlg() {
    var d = $("dlg");
    if (d.showModal) d.showModal(); else { d.setAttribute("open", ""); d.classList.add("sin-soporte"); }
    document.body.classList.add("bloqueado");
  }
  function cerrarDlg() {
    var d = $("dlg");
    if (d.close) d.close(); else d.removeAttribute("open");
    document.body.classList.remove("bloqueado");
  }

  function mensaje(f) {
    var t = totales();
    var l = N.demo
      ? ["⚠️ PEDIDO DE PRUEBA (DEMO) — NO PREPARAR ⚠️", "", "¡Hola! Quiero hacer un pedido:", ""]
      : ["¡Hola! Quiero hacer un pedido:", ""];
    Object.keys(pedido).forEach(function (k) {
      l.push("• " + pedido[k] + " × " + item(k).n + " — " + plata(pedido[k] * item(k).p));
    });
    if (envio()) l.push("• Envío — " + plata(envio()));
    l.push("");
    l.push("*Total: " + plata(t.sub + envio()) + "*");
    l.push("Entrega: " + f.entrega.value + (esEnvio() ? " — " + f.dir.value.trim() : ""));
    l.push("Pago: " + f.pago.value + (f.pago.value === "Transferencia" && N.alias ? " (alias " + N.alias + ")" : ""));
    if (f.nota.value.trim()) l.push("Aclaraciones: " + f.nota.value.trim());
    l.push("A nombre de: " + f.nombre.value.trim());
    return l.join("\n");
  }

  function eventos() {
    function clickCant(e) {
      var b = e.target.closest("button[data-a]");
      if (!b || !b.parentNode.dataset.k) return;
      cambiar(b.parentNode.dataset.k, b.dataset.a === "+" ? 1 : -1);
    }
    $("carta").addEventListener("click", clickCant);
    $("lista").addEventListener("click", clickCant);
    $("verPedido").addEventListener("click", function () {
      $("vista").hidden = true; $("form").hidden = false;
      refrescar(); abrirDlg();
    });
    $("cerrar").addEventListener("click", cerrarDlg);
    $("dlg").addEventListener("close", function () { document.body.classList.remove("bloqueado"); });
    $("dlg").addEventListener("click", function (e) { if (e.target === this) cerrarDlg(); }); // tocar fuera cierra
    $("vaciar").addEventListener("click", function () { pedido = {}; refrescar(); });
    var f = $("form");
    f.addEventListener("change", function () {
      $("dirWrap").hidden = !esEnvio();
      refrescar();
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = "";
      if (!f.nombre.value.trim()) err = "Escribí tu nombre para el pedido.";
      else if (esEnvio() && !f.dir.value.trim()) err = "Escribí la dirección de entrega.";
      $("error").textContent = err;
      $("error").hidden = !err;
      if (err) { (f.nombre.value.trim() ? f.dir : f.nombre).focus(); return; }
      var txt = mensaje(f);
      // DEMO: nunca se abre WhatsApp. Se muestra cómo le llegaría el pedido al local.
      if (N.demo) { mostrarVistaPrevia(txt); return; }
      if (!numeroValido(N.whatsapp)) {
        $("error").textContent = "Este local todavía no tiene WhatsApp configurado. Llamalo o pedí en el local.";
        $("error").hidden = false;
        return;
      }
      var url = "https://wa.me/" + N.whatsapp + "?text=" + encodeURIComponent(txt);
      var w = window.open(url, "_blank");
      if (w) { try { w.opener = null; } catch (e2) {} }
      else window.location.href = url; // navegadores dentro de Instagram/Facebook
    });
    $("volver").addEventListener("click", function () { $("vista").hidden = true; $("form").hidden = false; });
  }

  // Número internacional sin "+" ni espacios. Argentina celular: 549 + área + número (12 a 13 dígitos).
  function numeroValido(n) { return /^[1-9]\d{9,14}$/.test(String(n || "")); }

  function mostrarVistaPrevia(txt) {
    var hora = new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
    // WhatsApp usa *texto* para negrita: lo imitamos de forma segura
    var html = esc(txt).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
    $("burbuja").innerHTML = html + '<span class="hora">' + hora + "</span>";
    $("form").hidden = true;
    $("vista").hidden = false;
    $("vista").scrollIntoView ? $("vista").scrollIntoView({ block: "start" }) : null;
  }

  function textosDemo() {
    if (!N.demo) return;
    $("enviar").textContent = "Ver cómo le llega el pedido al local";
    $("notaEnvio").textContent = "Esto es una demostración: el pedido no se envía a nadie.";
  }

  try { cabecera(); carta(); cargar(); eventos(); textosDemo(); refrescar(); seguirCategorias(); }
  catch (err) { if (window.console) console.error(err); }
})();
