/* Estatísticas do servidor Minecraft - site estático. Vanilla JS, sem build.
 * Dados: window.PUBLIC_DATA (de data/public.js) se existir, senão fetch("data/public.json").
 * Contrato: SCHEMA.md (inclui "v2 additions": lang, names, bestiary, collector).
 *
 * Textos da interface: todos no objeto T abaixo (pt-BR).
 *  - T.* são textos fixos (confiáveis). Para HTML use tr(T.x, {var: html}) — o modelo é escapado e as
 *    variáveis entram como HTML já pronto (o chamador escapa). Para atributos use fill() + esc().
 *  - Textos que chegam nos dados (títulos de categoria, prêmios, medalhas, etc.) já vêm em português.
 *  - Ids (mobs, itens, causas, famílias, modos, marcos, dimensões) passam por data.names.<mapa>.
 */
(function () {
  "use strict";

  var LOCALE = "pt-BR";
  var SERVER_NAME = "ResenhaCraft";   // nome do servidor: troque aqui (aparece no título, no cabeçalho e no rodapé)

  // ================================================================== dicionário
  var T = {
    title: SERVER_NAME + " · Estatísticas",
    brand: SERVER_NAME,
    updated: "Atualizado em {date} às {time}",
    footer: "Estatísticas do " + SERVER_NAME + ". Nada aqui mostra onde ficam as bases. Os números são atualizados algumas vezes por dia.",
    nav_label: "Seções",
    nav: [
      ["semana", "📅", "Esta semana"], ["geral", "🏆", "Geral"], ["pvp", "⚔", "PvP"], ["bestiario", "🐾", "Bestiário"],
      ["colecionador", "🎒", "Colecionador"], ["riqueza", "💰", "Riqueza"], ["conquistas", "🎖", "Conquistas"], ["servidor", "📊", "Servidor"], ["regras", "📜", "Como funciona"]
    ],

    // genéricos
    no_data: "Ainda não há dados suficientes.",
    admin: "Admin",
    admin_title: "Admin do servidor (joga e entra no ranking como todo mundo)",
    reason_min_hours: "< 2 h ativas",
    reason_unranked: "fora do ranking",
    reason_min_hours_title: "Jogue mais um pouco nesta semana para entrar no ranking desta categoria",
    reason_other_title: "Fora do ranking",
    chart: "gráfico",
    back: "← Voltar",
    view_label: "Ver:",
    whole_server: "Servidor inteiro",
    player_not_found_short: "Jogador “{name}” não encontrado.",

    // erros
    err_title: "Sem estatísticas para mostrar",
    err_no_fetch: "Este navegador não consegue carregar os dados.",
    err_file: "Aberto direto do disco, o navegador bloqueia o carregamento de data/public.json. Sirva a pasta com um pequeno servidor web ou adicione data/public.js.",
    err_http: "Não foi possível carregar o arquivo de estatísticas ({msg}). Talvez ele ainda não tenha sido publicado; tente de novo em alguns minutos.",
    err_unknown: "erro desconhecido",
    err_damaged: "O arquivo de estatísticas parece estar corrompido e não pôde ser exibido.",
    err_view: "Algo deu errado ao mostrar esta página.",

    // tabelas / blocos compartilhados
    th_player: "Jogador",
    th_points: "Pontos",
    th_cat_wins: "Vitórias em categorias",
    no_ranked: "Nenhum jogador no ranking ainda.",
    no_cat_results: "Ainda não há resultados por categoria.",
    nobody_ranked: "Ninguém no ranking ainda.",
    full_list: "Lista completa ({n})",
    week_label: "Semana de {start} a {end}",
    week_current: " (atual)",

    // semana
    this_week: "Esta semana",
    past_week: "Semana anterior",
    week_select: "Semana:",
    no_weeks: "Nenhuma semana registrada ainda.",
    week_sub: "Segunda a domingo, horário de Chicago",
    partial_note_html: "⏳ <b>Semana parcial:</b> o rastreamento só pegou parte desta semana.",
    current_note: "🔄 A semana ainda está rolando: a classificação pode mudar até domingo.",
    potw: "Jogador da Semana",
    potw_so_far: "Jogador da Semana (até agora)",
    potw_meta_one: "{pts} pontos · {wins} vitória em categoria",
    potw_meta_many: "{pts} pontos · {wins} vitórias em categorias",
    no_ranked_week: "Nenhum jogador no ranking nesta semana ainda.",
    standings: "Classificação",
    points_note: "Pontos por categoria: 10, 8, 6, 5, 4, 3, 2, 1.",
    fun_awards: "Prêmios da semana",
    fun_title: "🎉 Prêmios divertidos",
    fun_note: "Prêmios engraçados de todos os tempos. Alguém pode roubar o seu!",
    no_awards: "Nenhum prêmio nesta semana.",
    categories: "Categorias",

    // geral
    alltime: "Geral",
    alltime_sub: "Tudo desde o começo",
    alltime_sub_date: "Tudo desde {date}.",
    overall_standings: "Classificação geral",
    hall_of_fame: "🏆 Hall da Fama",
    hof_empty: "Nenhuma semana fechou ainda. O primeiro Jogador da Semana sai no domingo à noite.",
    th_week: "Semana",
    th_potw: "Jogador da Semana",

    // pvp
    pvp_title: "PvP",
    pvp_note: "Ganhar de alguém forte faz você subir mais. Quem lutou pouco fica na lista de espera.",
    pvp_ranking: "🏆 Ranking de PvP",
    th_rating: "Rating",
    th_wins: "Vitórias",
    th_losses: "Derrotas",
    curious: "🤓 Para os curiosos",
    curious_note: "O Rating acima usa o método Bradley-Terry. Aqui estão outros jeitos de calcular, só para comparar.",
    pvp_kills_recorded: "abates PvP registrados",
    pvp_players_rated: "jogadores com rating",
    ratings_empty: "Ainda não há lutas suficientes para ninguém ter rating.",
    th_fights: "Lutas",
    th_counted: "valem",
    th_bt_sub: "% de vitória vs média",
    th_glicko_sub: "± incerteza",
    what_are_these: "O que são esses ratings?",
    decides_rank: " — decide o ranking",
    no_desc: "Sem descrição.",
    too_few_title: "⏳ Lista de espera",
    too_few_empty: "Todo mundo que lutou já tem rating.",
    too_few_note: "Ainda lutaram pouco para ter rating.",
    fight_one: "{n} luta",
    fight_many: "{n} lutas",
    matrix_title: "⚔ Quem derrotou quem",
    matrix_note: "Linha = quem matou, coluna = quem morreu. Quanto mais vermelho, mais abates.",
    matrix_corner: "matou ↓ / vítima →",
    matrix_self: "(ele mesmo)",
    matrix_cell: "{killer} matou {victim} {n}×",
    matrix_empty: "Nenhuma luta PvP ainda.",
    nemesis_title: "😈 Nêmesis",
    nemesis_empty: "Nenhuma rivalidade ainda.",
    nemesis_note: "O jogador que mais matou cada um.",
    th_nemesis: "Nêmesis",
    th_kills: "Abates",

    // conquistas
    achievements: "Conquistas",
    medals_title: "🎖 Medalhas",
    medals_note: "Cada medalha tem 4 níveis. O número embaixo de cada nível é quanto precisa; \"jog.\" é quantos jogadores já têm.",
    no_badges_defined: "Nenhuma medalha definida.",
    tier_players: "{n} jog.",
    secrets_title: "🤫 Medalhas secretas",
    secrets_note: "Algumas medalhas são segredo! Elas só aparecem depois que alguém consegue.",
    secret_players_one: "{n} jogador tem",
    secret_players_many: "{n} jogadores têm",
    secret_locked: "Ninguém descobriu ainda",
    secret_locked_player: "Ainda não descoberta",
    badge_shelves: "Estantes de medalhas",
    medals_count: "{n} de {total} medalhas",
    medal_not_yet: "Ainda não",
    medal_progress: "{v} / {next}",
    medal_progress_title: "{v} de {next} para o próximo nível",
    no_players: "Nenhum jogador ainda.",
    no_badges_keep: "Nenhuma medalha ainda — continue jogando!",
    no_badges: "Nenhuma medalha ainda.",
    tiers: { bronze: "Bronze", silver: "Prata", gold: "Ouro", diamond: "Diamante" },
    tier_letters: { bronze: "B", silver: "P", gold: "O", diamond: "D" },
    max_tier: "nível máximo",
    server_firsts: "Primeiras do servidor",
    firsts_hall: "🏅 Hall das primeiras vezes",
    firsts_empty: "Nenhuma primeira vez registrada ainda.",
    approx_title: "Data aproximada",
    by_date: "até {date}",
    before_tracking: "antes das estatísticas",
    before_tracking_title: "Alguém conseguiu isso antes das estatísticas começarem",
    still_open: "🔓 Ainda em aberto",
    all_claimed: "Todas as primeiras vezes já foram conquistadas!",
    open_note: "Ninguém fez isso ainda. Seja o primeiro!",
    not_yet: "ainda não",

    // servidor
    server_title: "Estatísticas do servidor",
    totals: {
      players: ["👥", "jogadores"], active_hours: ["⏱", "horas ativas"], blocks_mined: ["⛏", "blocos minerados"], blocks_placed: ["🧱", "blocos colocados"],
      mob_kills: ["🗡", "mobs derrotados"], deaths: ["💀", "mortes"], pvp_kills: ["⚔", "abates PvP"], distance: ["🚶", "blocos percorridos"], chunks_explored: ["🧭", "chunks explorados"], explosions: ["💥", "explosões"]
    },
    mob_danger: "☠ Mobs mais perigosos",
    mob_danger_note: "Quantas vezes cada mob derrotou alguém.",
    mob_danger_tip: "{mob} derrotou jogadores {deaths} vezes",
    see_more: "Ver mais",
    death_causes: "💀 Causas de morte",
    explosions: "💥 Explosões",
    ex_count: "Explosões",
    ex_blocks: "Blocos destruídos",
    by_cause: "Por causa",
    material_mix: "🧱 Mistura de materiais de construção por dia",
    material_note: "Do que são feitas as construções de cada dia.",
    per_day: "📅 Atividade por dia",
    per_day_chart: "Horas ativas por dia",
    per_day_tip: "{day}: {h} h ativas, {p} jogadores",
    th_day: "Dia",
    th_active_h: "Horas ativas",
    th_players: "Jogadores",
    th_blocks_mined: "Blocos minerados",

    // regras
    rules_title: "Como funciona a pontuação",
    // (o restante das regras está em viewRules, montado só com textos daqui)
    rules: {
      seasons: "📅 Temporadas semanais",
      s1_html: "Cada semana é uma temporada nova, de <b>segunda a domingo</b>.",
      s2: "Em cada categoria, os 8 primeiros ganham pontos:",
      s3_html: "Quem somar mais pontos vira o <b>Jogador da Semana</b> 🏆 e entra no Hall da Fama.",
      s4: "A aba Geral usa as mesmas categorias, somando tudo desde o começo.",
      fair: "⚖ Regras de jogo limpo",
      f1_html: "Só conta o que você faz jogando de verdade no sobrevivência. Ficar AFK ou no criativo não conta.",
      f2_html: "Farmar não compensa: repetir a mesma coisa sem parar rende cada vez menos, e sorte numa sessão curta não basta para chegar ao topo.",
      f3_html: "",
      f4_html: "",
      f5_html: "O admin joga e entra no ranking como todo mundo.",
      pvp: "⚔ PvP",
      p1_html: "O ranking de PvP considera contra quem você ganhou: vencer alguém forte vale mais.",
      p2_html: "Matar a mesma pessoa várias vezes seguidas não faz ninguém subir.",
      p3_html: "Quem ainda lutou pouco aparece na lista de espera.",
      coll: "🐾 Bestiário e Colecionador",
      c1: "O Bestiário mostra todas as criaturas do jogo. As que ninguém derrotou ainda aparecem como ???.",
      c2: "O Colecionador conta quantos itens diferentes cada um já conseguiu.",
      badges: "🎖 Medalhas e primeiras vezes",
      b1_html: "As medalhas têm quatro níveis: {chips}. E algumas são segredo! 🤫",
      b2: "As primeiras vezes do servidor mostram quem fez algo antes de todo mundo.",
      wealth: "💰 Riqueza",
      privacy: "🔒 Privacidade",
      privacy_text: "Nada aqui mostra onde ficam as bases ou quando alguém está online.",
      cats: "📋 Categorias",
      th_cat: "Categoria",
      th_what: "O que conta",
      th_unit: "Unidade",
      kind_rate: "por hora de jogo",
      kind_max: "melhor marca",
      kind_total: "total"
    },

    // bestiário
    bestiary: "Bestiário",
    bestiary_missing: "O bestiário ainda não está disponível. Ele aparece aqui assim que os dados forem atualizados.",
    bestiary_completion: "{found} de {total} criaturas derrotadas",
    bestiary_player_completion: "{found} de {total} criaturas derrotadas por {player}",
    bestiary_none: "Nenhuma criatura registrada.",
    bestiary_note_server: "Criaturas que ninguém derrotou ainda aparecem como ???. Os chefes vêm primeiro.",
    bestiary_note_player: "Criaturas que {player} ainda não derrotou aparecem como ???.",
    boss: "Chefe",
    locked_name: "???",
    locked_text: "Ainda não derrotado",
    kills_one: "abate",
    kills_many: "abates",
    server_kills: "Servidor: {n}",
    first_killer: "Primeiro: {player} · {date}",
    top_killer: "Recordista: {player} ({n})",
    first_on_server: "⭐ Primeiro do servidor",
    top_on_server: "🏅 Recordista do servidor",

    // colecionador
    collector: "Colecionador",
    collector_missing: "O colecionador ainda não está disponível. Ele aparece aqui assim que os dados forem atualizados.",
    collector_completion: "{found} de {total} itens obtidos",
    collector_player_completion: "{found} de {total} itens obtidos por {player}",
    collector_since: "Itens contam a partir de {date}.",
    search_label: "Buscar item",
    search_ph: "Buscar por nome…",
    only_exclusive: "Só exclusivos",
    no_match: "Nenhum item encontrado com esse filtro.",
    no_items: "Nenhum item registrado ainda.",
    other_cat: "Outros",
    players_one: "{n} jogador",
    players_many: "{n} jogadores",
    exclusive_of: "Exclusivo de {player}",
    first_item: "Primeiro: {player} · {date}",
    new_this_week: "✨ Novidades desta semana",
    new_none: "Nenhum item novo nesta semana.",
    more_items: "e mais {n} itens",

    // riqueza
    wealth: "Riqueza",
    wealth_missing: "A riqueza ainda não está disponível.",
    wealth_explain: "Quanto vale tudo o que cada um tem: o que carrega, o que guarda e o que construiu com blocos valiosos.",
    wealth_asof: "Atualizado uma vez por dia ({date}).",
    wealth_rounded: "Valores aproximados.",
    wealth_standing: "Não conta pontos para o Jogador da Semana.",
    wealth_privacy: "Nada mostra onde as coisas estão guardadas.",
    wealth_unit: "pontos de ferro",
    approx: "≈ {v}",
    server_total: "total do servidor",
    unattributed: "não atribuído",
    unattributed_note: "Coisas que não dá para dizer de quem são.",
    wealth_ranking: "Ranking de riqueza",
    wealth_compare: "Quem tem mais?",
    wealth_points_note: "Todas as barras usam a mesma régua, em pontos de ferro (aproximados).",
    unattributed_cap: "Sem dono",
    wealth_blocks: "💎 Se fosse tudo em blocos de diamante",
    wealth_blocks_note: "Cada bloco de diamante vale 72 pontos. Quem tem pouco aparece em blocos de ouro ou de ferro.",
    blk_count: "≈ {n} blocos de {kind}",
    blk_count_one: "≈ 1 bloco de {kind}",
    blk_diamond: "diamante", blk_gold: "ouro", blk_iron: "ferro",
    wealth_history: "📈 Dia a dia",
    wealth_none: "Ninguém tem riqueza registrada ainda.",
    th_total: "Total",
    th_composition: "Composição",
    th_valuables: "Valiosos",
    th_growth: "Crescimento",
    carried: "Carregado",
    carried_desc: "inventário e baú do Ender",
    stored: "Guardado",
    stored_desc: "baús e afins",
    built: "Construído",
    built_desc: "blocos valiosos",
    growth_since: "{v} desde {date}",
    valuables: [
      ["diamond", "💎", "diamante", "diamantes"], ["netherite", "⬛", "netherita", "netherita"], ["enchanted_book", "📖", "livro encantado", "livros encantados"],
      ["totem", "🗿", "totem", "totens"], ["elytra", "🪽", "élitro", "élitros"]
    ],
    wealth_player_rank_html: "Posição <b>{rank}</b> · <b>≈ {v}</b> {unit}",
    wealth_player_none: "Sem dados de riqueza para este jogador.",
    see_wealth: "ver ranking de riqueza",

    // jogador
    player_not_found: "Jogador não encontrado",
    player_not_found_text: "Nenhum jogador chamado “{name}” aparece nas estatísticas.",
    back_week: "Voltar para esta semana",
    active_hours: "{h} horas ativas",
    active_unknown: "tempo ativo desconhecido",
    first_seen: " · visto pela primeira vez em {date}",
    xp_level: " · nível de XP {n}",
    view_bestiary: "🐾 Ver bestiário",
    view_collection: "🎒 Ver coleção",
    ranks: "🏆 Classificação",
    latest_week: "Última semana",
    overall_line_html: "Geral <b>{rank}</b> · {pts} pts · {wins} vitórias",
    potw_times: "👑 Jogador da Semana ×{n}: {weeks}",
    not_ranked_yet: "Ainda fora do ranking em todas as categorias.",
    totals_title: "📦 Números",
    dist_by_dim: "Distância por dimensão",
    badges_title: "🎖 Medalhas",
    mining: "⛏ Faro de minerador",
    build: "🧱 Ritmo de construção",
    exposure: "💥 Exposição a explosões",
    deaths_by: "💀 Mortes por causa",
    no_deaths: "Nenhuma morte registrada.",
    // principais (sempre visíveis) e o resto em "Ver mais"
    ptotals: [
      ["blocks_mined", "Blocos minerados"], ["blocks_placed", "Blocos colocados"], ["mob_kills", "Mobs derrotados"], ["diamonds", "Diamantes"],
      ["deaths", "Mortes"], ["areas_explored", "Chunks explorados"], ["item_types", "Itens diferentes"], ["longest_life_h", "Vida mais longa (h)"]
    ],
    ptotals_more: [
      ["net_placed", "Blocos que ficaram construídos"], ["ore_value", "Pontos de minério"], ["deep_blocks", "Blocos minerados bem fundo"],
      ["hunter_points", "Pontos de caçador"], ["species", "Tipos de mob derrotados"], ["pvp_kills", "Vitórias no PvP"], ["pvp_deaths", "Derrotas no PvP"],
      ["distance", "Blocos andados"], ["top_speed", "Velocidade máxima (m/s)"], ["block_types_placed", "Tipos de bloco usados"]
    ],
    no_mining: "Ainda não minerou o bastante para ganhar estrelas.",
    stars_label: "{n} de 5 estrelas",
    no_build: "Ainda não há dados de construção.",
    net_per_day: "Saldo de blocos colocados por dia",
    net_per_day_chart: "Saldo de blocos por dia",
    net_tip: "{day}: {n} blocos",
    top_families: "Principais famílias de materiais",
    no_explosions: "Nenhuma explosão por perto — que sorte!",
    ex_near: "Explosões por perto",
    ex_blocks_around: "Blocos destruídos ao seu redor",

    no_pvp: "Nenhum PvP ainda.",
    kills: "Abates",
    deaths: "Mortes",
    nemesis_line: "😈 Nêmesis: {player}",
    nemesis_killed_you: "(matou você {n}×)",
    victim_line: "🎯 Vítima favorita: {player}",
    victim_kills: "({n} abates)",
    pvp_rank_line_html: "Ranking de PvP: <b>{rank}</b> · Rating {bt}",
    all_ratings: "ver ranking de PvP",
    unranked: "fora do ranking",
    not_rated_yet: "Ainda sem rating: {n} lutas até agora."
  };

  var D = null;            // dados carregados
  var PL = {};             // nome do jogador -> objeto

  // Nomes curtos para listas e tabelas (o nome completo fica no title e no cabeçalho da ficha do jogador).
  // Regra: tira um número final de 3+ dígitos (e o espaço/_ antes dele). Edite SHORT_OVERRIDES para escolher à mão.
  var SHORT_OVERRIDES = {
    // "GRAGOM PVP 0402": "GRAGOM PVP",
  };
  var SHORT = {};          // nome completo -> nome curto (calculado em start)
  function computeShortNames(all) {
    var cand = {}, count = {};
    all.forEach(function (n) {
      var s = Object.prototype.hasOwnProperty.call(SHORT_OVERRIDES, n) ? SHORT_OVERRIDES[n] : String(n).replace(/[\s_]*\d{3,}$/, "");
      if (!s) s = n;
      cand[n] = s; count[s] = (count[s] || 0) + 1;
    });
    all.forEach(function (n) { SHORT[n] = (count[cand[n]] > 1 && cand[n] !== n) ? n : cand[n]; });
  }
  function shortName(n) { return Object.prototype.hasOwnProperty.call(SHORT, n) ? SHORT[n] : n; }
  var CAT = {};            // id da categoria -> categoria
  var NAMES = {};          // data.names
  var app = document.getElementById("app");
  var colState = { q: "", excl: false };

  // ------------------------------------------------------------------ helpers
  function esc(s) {
    if (s === null || s === undefined) return "";
    return String(s).replace(/[&<>"'`]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" }[c];
    });
  }
  // substitui {chave} (sem escapar nada)
  function fill(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] !== undefined ? String(vars[k]) : m; });
  }
  // modelo de texto (escapado) + variáveis em HTML
  function tr(tpl, vars) { return fill(esc(tpl), vars); }
  // modelo com marcação própria (*_html) + variáveis em HTML
  function trH(tpl, vars) { return fill(tpl, vars); }
  function plural(n, one, many, vars) { vars = vars || {}; if (vars.n === undefined) vars.n = fmtAuto(n); return tr(n === 1 ? one : many, vars); }

  function isNum(n) { return typeof n === "number" && isFinite(n); }
  var nfCache = {};
  function fmt(n, dec) {
    if (!isNum(n)) return "—";
    dec = isNum(dec) ? Math.max(0, Math.min(4, dec)) : (Number.isInteger(n) ? 0 : 1);
    var f = nfCache[dec] || (nfCache[dec] = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: dec, maximumFractionDigits: dec }));
    return f.format(n);
  }
  function fmtAuto(n) { return isNum(n) ? fmt(n, Number.isInteger(n) ? 0 : 1) : "—"; }
  function pct(n) { return isNum(n) ? fmt(n, 1) + "%" : "—"; }
  function arr(a) { return Array.isArray(a) ? a : []; }
  function obj(o) { return o && typeof o === "object" && !Array.isArray(o) ? o : {}; }

  var dfShort = null, dfLong = null;
  function fmtDate(s, withYear) {
    if (!s || typeof s !== "string") return "—";
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (!m) return esc(s);
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    try {
      if (withYear) return (dfLong || (dfLong = new Intl.DateTimeFormat(LOCALE, { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }))).format(d);
      return (dfShort || (dfShort = new Intl.DateTimeFormat(LOCALE, { day: "2-digit", month: "2-digit", timeZone: "UTC" }))).format(d);
    } catch (e) { return m[3] + "/" + m[2] + (withYear ? "/" + m[1] : ""); }
  }
  function fmtGenerated(s) {
    if (!s) return "";
    var d = new Date(s);
    if (isNaN(d.getTime())) return "";
    try {
      var date = new Intl.DateTimeFormat(LOCALE, { day: "2-digit", month: "2-digit" }).format(d);
      var time = new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
      return fill(T.updated, { date: date, time: time });
    } catch (e) { return ""; }
  }
  function cap(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
  function idText(id) { return String(id === null || id === undefined ? "" : id).replace(/_/g, " "); }
  // tradução de ids via data.names.<mapa> (aceita uma lista de mapas, em ordem); retorna texto puro
  function nm(maps, id) {
    if (id === null || id === undefined) return "";
    maps = Array.isArray(maps) ? maps : [maps];
    for (var i = 0; i < maps.length; i++) {
      var m = obj(NAMES[maps[i]]);
      if (typeof m[id] === "string" && m[id]) return m[id];
    }
    return idText(id);
  }
  function normalize(s) {
    s = String(s || "").toLowerCase();
    try { s = s.normalize("NFD").replace(/[̀-ͯ]/g, ""); } catch (e) { /* navegador antigo */ }
    return s;
  }

  // cor do jogador: só hex; clareia cores muito escuras para contraste no fundo escuro
  function safeColor(c) {
    if (typeof c !== "string" || !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c)) return "#e8e6df";
    var h = c.length === 4 ? "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c;
    var r = parseInt(h.substr(1, 2), 16), g = parseInt(h.substr(3, 2), 16), b = parseInt(h.substr(5, 2), 16);
    var lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    if (lum < 0.45) {
      var t = (0.45 - lum) / 0.45 * 0.6 + 0.15;
      r = Math.round(r + (255 - r) * t); g = Math.round(g + (255 - g) * t); b = Math.round(b + (255 - b) * t);
      return "rgb(" + r + "," + g + "," + b + ")";
    }
    return h;
  }
  function playerHref(name) { return "#jogador/" + encodeURIComponent(name); }
  function pname(name, opts) {
    opts = opts || {};
    if (name === null || name === undefined || name === "") return '<span class="muted">—</span>';
    var p = PL[name];
    var color = safeColor(p ? p.color : null);
    // a etiqueta Admin só aparece no cabeçalho da ficha do próprio jogador (opts.adminTag)
    var tag = (p && p.admin && opts.adminTag) ? '<span class="tag admin" title="' + esc(T.admin_title) + '">' + esc(T.admin) + "</span>" : "";
    var shown = opts.full ? name : shortName(name);
    return '<a class="pname" style="color:' + color + '" href="' + esc(playerHref(name)) + '" title="' + esc(name) + '">' +
      esc(shown) + "</a>" + tag;
  }
  function medal(rank) { return rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : (isNum(rank) ? rank + "º" : "—"); }
  function reasonText(r) {
    if (r === "min_hours") return T.reason_min_hours;
    return r ? idText(r) : T.reason_unranked;
  }
  function reasonTitle(r) {
    if (r === "min_hours") return T.reason_min_hours_title;
    return T.reason_other_title;
  }
  function empty(msg) { return '<p class="empty">' + esc(msg || T.no_data) + "</p>"; }
  function playerNames() {
    return arr(D.players).map(function (p) { return p.name; }).filter(function (n) { return typeof n === "string"; })
      .sort(function (a, b) { return a.localeCompare(b, LOCALE, { sensitivity: "base" }); });
  }

  // ---- gráficos de barras (CSS)
  // rows: [{label(html), value, display(html), cls, title}]
  function bars(rows, opts) {
    opts = opts || {};
    rows = arr(rows).filter(function (r) { return r; });
    if (opts.sort) rows = rows.slice().sort(function (a, b) { return (isNum(b.value) ? b.value : -Infinity) - (isNum(a.value) ? a.value : -Infinity); });
    if (!rows.length) return empty(opts.empty);
    var max = opts.max || Math.max.apply(null, rows.map(function (r) { return isNum(r.value) ? Math.abs(r.value) : 0; }).concat([0]));
    var h = '<div class="bars">';
    rows.forEach(function (r) {
      var w = max > 0 && isNum(r.value) ? Math.max(0, Math.min(100, Math.abs(r.value) / max * 100)) : 0;
      var marker = isNum(r.marker) && max > 0 ? '<span class="marker" style="left:calc(' + Math.min(100, r.marker / max * 100).toFixed(1) + '% - 1px)" title="' + esc(r.markerTitle || "") + '"></span>' : "";
      h += '<div class="lbl" title="' + esc(r.title || r.plain || "") + '">' + r.label + "</div>" +
        '<div class="track"' + (r.title ? ' title="' + esc(r.title) + '"' : "") + '><div class="fill ' + (r.cls || "") + '" style="width:' + w.toFixed(1) + '%"></div>' + marker + "</div>" +
        '<div class="val">' + (r.display !== undefined ? r.display : fmtAuto(r.value)) + "</div>";
    });
    return h + "</div>";
  }
  // duas barras por linha: % do tempo (dourado) e % da distância (verde)
  // ---- medalhas: ícones em medals/<id>-<nível>.png e medals/<secreto>.png
  var TIER_ORDER = ["bronze", "silver", "gold", "diamond"];
  function tierOrder() {
    var t = arr(D && D.badge_tiers).filter(function (x) { return T.tiers[x]; });
    return t.length ? t : TIER_ORDER;
  }
  function safeId(id) { return typeof id === "string" && /^[a-z0-9_\-]+$/i.test(id); }
  function medalImg(src, cls, title, fb, size) {
    if (!src) return '<span class="micon txt ' + cls + '" aria-hidden="true">' + esc(fb || "?") + "</span>";
    return '<img class="micon ' + cls + '" src="' + esc(src) + '" alt="' + esc(title || "") + '" title="' + esc(title || "") + '" width="' + size + '" height="' + size + '" data-fb="' + esc(fb || "?") + '">';
  }
  function medalSrc(id, tier) { return safeId(id) && safeId(tier) ? "medals/" + id + "-" + tier + ".png" : null; }
  function secretSrc(id) { return safeId(id) ? "medals/" + id + ".png" : null; }
  function medalFallback(img) {
    var s = document.createElement("span");
    s.className = img.className + " txt";
    s.setAttribute("aria-hidden", "true");
    s.textContent = img.getAttribute("data-fb") || "?";
    if (img.parentNode) img.parentNode.replaceChild(s, img);
  }
  var nfCompact = null;
  function shortNum(n) {
    if (!isNum(n)) return "—";
    if (Math.abs(n) < 1000) return fmtAuto(n);
    try { return (nfCompact || (nfCompact = new Intl.NumberFormat(LOCALE, { notation: "compact", maximumFractionDigits: 1 }))).format(n); }
    catch (e) { return fmt(n, 0); }
  }
  // gráfico de colunas em SVG: items [{label, value, title}]
  function svgColumns(items, opts) {
    opts = opts || {};
    items = arr(items);
    if (!items.length) return empty();
    var W = 600, H = 190, pad = 26, top = 16, n = items.length;
    var vals = items.map(function (i) { return isNum(i.value) ? i.value : 0; });
    var max = Math.max.apply(null, vals.concat([0])), min = Math.min.apply(null, vals.concat([0]));
    var span = (max - min) || 1;
    var plotH = H - pad - top;
    var zeroY = top + plotH * (max / span);
    var bw = (W - 20) / n;
    var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.label || T.chart) + '">';
    s += '<line x1="10" x2="' + (W - 10) + '" y1="' + zeroY.toFixed(1) + '" y2="' + zeroY.toFixed(1) + '" stroke="#555" stroke-width="1"/>';
    items.forEach(function (it, i) {
      var v = vals[i];
      var h = Math.abs(v) / span * plotH;
      var x = 10 + i * bw + bw * 0.15, w = bw * 0.7;
      var y = v >= 0 ? zeroY - h : zeroY;
      var col = v < 0 ? "#e0584a" : (opts.color || "#6cc644");
      s += "<g><title>" + esc(it.title || (it.label + ": " + fmtAuto(v))) + "</title>" +
        '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(h, 0.5).toFixed(1) + '" fill="' + col + '" stroke="#000" stroke-width="2"/>' +
        '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (v >= 0 ? y - 4 : y + h + 11).toFixed(1) + '" text-anchor="middle">' + esc(it.valueLabel !== undefined ? it.valueLabel : fmtAuto(v)) + "</text>" +
        '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(it.label) + "</text></g>";
    });
    return s + "</svg>";
  }
  // barra de progresso de coleção
  function completion(found, total, p, labelHtml) {
    var pc = isNum(p) ? p : (isNum(found) && isNum(total) && total > 0 ? found / total * 100 : null);
    var w = isNum(pc) ? Math.max(0, Math.min(100, pc)) : 0;
    return '<div class="completion"><div class="cbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + w.toFixed(1) + '"><span style="width:' + w.toFixed(1) + '%"></span></div>' +
      '<div class="clabel">' + labelHtml + ' <b class="cpct">' + pct(pc) + "</b></div></div>";
  }
  function scopeSelect(base, current) {
    var names = playerNames();
    var h = '<label class="small muted" for="scope-select">' + esc(T.view_label) + '</label><select id="scope-select" data-base="' + esc(base) + '">' +
      '<option value=""' + (!current ? " selected" : "") + ">" + esc(T.whole_server) + "</option>";
    if (current && names.indexOf(current) < 0) names.push(current);
    names.forEach(function (n) { h += '<option value="' + esc(n) + '"' + (n === current ? " selected" : "") + ">" + esc(shortName(n)) + "</option>"; });
    return h + "</select>";
  }

  var FAMILY_COLORS = { "dirt/grass": "#6cc644", "wood": "#b5823c", "stone": "#9a9da3", "deepslate": "#5a6a8a", "glass": "#8fd3e8",
    "sand": "#e3d28c", "sandstone": "#e3d28c", "wool": "#e8e8e8", "concrete": "#c06bd6", "ore": "#5aa9e6", "nether": "#a33a3a",
    "terracotta": "#c0704a", "brick": "#a0523a", "plants": "#3f9d4a", "redstone": "#e0302a", "other": "#c9b8a0" };
  var FALLBACK_COLORS = ["#f4c542", "#5aa9e6", "#d65cd6", "#ff7a59", "#4fd1c5", "#a3e635", "#f472b6", "#94a3b8"];
  function familyColor(f, i) { return FAMILY_COLORS[f] || FALLBACK_COLORS[i % FALLBACK_COLORS.length]; }

  // ------------------------------------------------------------------ carregamento
  function renderChrome() {
    document.title = T.title;
    var st = document.getElementById("site-title");
    if (st) st.textContent = T.brand;
    var nav = document.getElementById("tabs");
    if (nav) {
      nav.setAttribute("aria-label", T.nav_label);
      nav.innerHTML = T.nav.map(function (t) { return '<a href="#' + t[0] + '" data-tab="' + t[0] + '">' + esc(t[1] + " " + t[2]) + "</a>"; }).join("");
    }
    var ft = document.getElementById("footer-text");
    if (ft) ft.textContent = T.footer;
  }
  function boot() {
    renderChrome();
    // ícones que falham ao carregar viram blocos de texto (erros de <img> não sobem, então captura)
    app.addEventListener("error", function (e) { var t = e.target; if (t && t.tagName === "IMG") { if (t.classList.contains("ico")) iconFallback(t); else if (t.classList.contains("mimg")) mobImgFallback(t); else if (t.classList.contains("micon")) medalFallback(t); } }, true);
    if (window.PUBLIC_DATA && typeof window.PUBLIC_DATA === "object") { start(window.PUBLIC_DATA); return; }
    if (!window.fetch) { fail(T.err_no_fetch); return; }
    fetch("data/public.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(start)
      .catch(function (e) {
        fail(location.protocol === "file:" ? T.err_file : fill(T.err_http, { msg: e && e.message ? e.message : T.err_unknown }));
      });
  }
  function fail(msg) {
    app.innerHTML = '<div class="panel error"><div class="big">🧱</div><h2>' + esc(T.err_title) + "</h2><p>" + esc(msg) + "</p></div>";
  }
  function start(data) {
    try {
      D = obj(data);
      NAMES = obj(D.names);
      arr(D.players).forEach(function (p) { if (p && p.name !== undefined) PL[p.name] = p; });
      var allNames = {};
      Object.keys(PL).forEach(function (n) { allNames[n] = 1; });
      [obj(D.bestiary).players, obj(D.collector).players].forEach(function (o) { Object.keys(obj(o)).forEach(function (n) { allNames[n] = 1; }); });
      arr(obj(D.wealth).players).forEach(function (r) { if (r && r.player) allNames[r.player] = 1; });
      arr(obj(obj(D.pvp).matrix).players).forEach(function (n) { allNames[n] = 1; });
      computeShortNames(Object.keys(allNames));
      arr(D.categories).forEach(function (c) { if (c && c.id) CAT[c.id] = c; });
      var up = document.getElementById("updated");
      if (D.generated) up.textContent = fmtGenerated(D.generated);
      // o nome do servidor vem de SERVER_NAME (o server_title dos dados é ignorado)
      window.addEventListener("hashchange", route);
      route();
    } catch (e) {
      fail(T.err_damaged);
      if (window.console) console.warn(e);
    }
  }

  // ------------------------------------------------------------------ rotas
  var ALIAS = { week: "semana", alltime: "geral", badges: "conquistas", server: "servidor", rules: "regras", player: "jogador",
    bestiary: "bestiario", collector: "colecionador", wealth: "riqueza", "bestiário": "bestiario" };
  function route() {
    var h = decodeHash(location.hash.replace(/^#/, ""));
    var slash = h.indexOf("/");
    var tab = slash >= 0 ? h.slice(0, slash) : h;
    var arg = slash >= 0 ? h.slice(slash + 1) : "";
    if (ALIAS[tab]) tab = ALIAS[tab];
    var views = { semana: viewWeek, geral: viewAlltime, pvp: viewPvp, bestiario: viewBestiary, colecionador: viewCollector, riqueza: viewWealth,
      conquistas: viewBadges, servidor: viewServer, regras: viewRules, jogador: viewPlayer };
    if (!views[tab]) { tab = "semana"; arg = ""; }
    var links = document.querySelectorAll("#tabs a");
    for (var i = 0; i < links.length; i++) {
      var on = links[i].getAttribute("data-tab") === tab;
      links[i].classList.toggle("active", on);
      if (on && links[i].parentNode && links[i].parentNode.scrollWidth > links[i].parentNode.clientWidth) {
        try { links[i].scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) { /* navegador antigo */ }
      }
    }
    var html;
    try { html = views[tab](arg); }
    catch (e) { html = '<div class="panel error"><p>' + esc(T.err_view) + "</p></div>"; if (window.console) console.warn(e); }
    app.innerHTML = html;
    bindView(tab);
    window.scrollTo(0, 0);
  }
  function decodeHash(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
  function bindView(tab) {
    var sel = document.getElementById("week-select");
    if (sel) sel.addEventListener("change", function () { location.hash = "#semana/" + encodeURIComponent(sel.value); });
    var sc = document.getElementById("scope-select");
    if (sc) sc.addEventListener("change", function () {
      location.hash = "#" + sc.getAttribute("data-base") + (sc.value ? "/" + encodeURIComponent(sc.value) : "");
    });
    var back = document.getElementById("back-link");
    if (back && history.length > 1) back.addEventListener("click", function (e) { e.preventDefault(); history.back(); });
    if (tab === "colecionador") bindCollector();
    // ícones que já falharam antes do bind (cache)
    var imgs = app.querySelectorAll("img.ico");
    for (var i = 0; i < imgs.length; i++) if (imgs[i].complete && imgs[i].naturalWidth === 0 && imgs[i].getAttribute("src")) iconFallback(imgs[i]);
    var mimgs = app.querySelectorAll("img.mimg");
    for (var k = 0; k < mimgs.length; k++) if (mimgs[k].complete && mimgs[k].naturalWidth === 0 && mimgs[k].getAttribute("src")) mobImgFallback(mimgs[k]);
    var micons = app.querySelectorAll("img.micon");
    for (var q = 0; q < micons.length; q++) if (micons[q].complete && micons[q].naturalWidth === 0 && micons[q].getAttribute("src")) medalFallback(micons[q]);
  }

  // ------------------------------------------------------------------ blocos compartilhados
  function standingsTable(st) {
    st = arr(st);
    if (!st.length) return empty(T.no_ranked);
    var h = '<div class="table-wrap"><table><thead><tr><th>#</th><th>' + esc(T.th_player) + '</th><th class="num">' + esc(T.th_points) + '</th><th class="num">' + esc(T.th_cat_wins) + "</th></tr></thead><tbody>";
    st.forEach(function (s) {
      h += '<tr class="top' + esc(s.rank) + '"><td class="rankcell">' + medal(s.rank) + "</td><td>" + pname(s.player) + '</td><td class="num">' + fmt(s.points, 0) +
        '</td><td class="num">' + fmt(s.wins, 0) + "</td></tr>";
    });
    return h + "</tbody></table></div>";
  }
  function categoryGrid(boards, unranked) {
    boards = obj(boards); unranked = obj(unranked);
    var cats = arr(D.categories).filter(function (c) { return c && (Array.isArray(boards[c.id]) || Array.isArray(unranked[c.id])); });
    if (!cats.length) return empty(T.no_cat_results);
    var h = '<div class="grid">';
    cats.forEach(function (c) {
      var b = arr(boards[c.id]), u = arr(unranked[c.id]);
      h += '<section class="card"><h3><span class="icon" aria-hidden="true">' + esc(c.icon || "■") + "</span>" + esc(c.title || c.id) +
        '<span class="unit">' + esc(c.unit || "") + "</span></h3>" +
        '<p class="desc" title="' + esc(c.desc || "") + '">' + esc(c.desc || "") + "</p>";
      var top = b.slice(0, 3), rest = b.slice(3);
      if (!b.length) h += empty(T.nobody_ranked);
      else {
        h += '<ol class="podium">';
        top.forEach(function (r) { h += podiumRow(c, r); });
        h += "</ol>";
      }
      if (rest.length || u.length) {
        h += "<details><summary>" + tr(T.full_list, { n: fmt(b.length + u.length, 0) }) + '</summary><ol class="podium">';
        rest.forEach(function (r) { h += podiumRow(c, r); });
        u.forEach(function (r) {
          h += '<li class="unranked" title="' + esc(reasonTitle(r.reason)) + '"><span class="medal">—</span>' + pname(r.player) +
            '<span class="tag reason">' + esc(reasonText(r.reason)) + '</span><span class="val">' + fmt(r.value, c.decimals) + "</span></li>";
        });
        h += "</ol></details>";
      }
      h += "</section>";
    });
    return h + "</div>";
  }
  function podiumRow(c, r) {
    return '<li class="r' + esc(r.rank) + '"><span class="medal">' + medal(r.rank) + "</span>" + pname(r.player) +
      (isNum(r.points) && r.points > 0 ? ' <span class="pts">+' + fmt(r.points, 0) + "</span>" : "") +
      '<span class="val">' + fmt(r.value, c.decimals) + "</span></li>";
  }
  function weekLabel(w) {
    return fill(T.week_label, { start: fmtDate(w.start || w.id), end: fmtDate(w.end) }) + (w.current ? T.week_current : "");
  }

  // ------------------------------------------------------------------ esta semana
  function viewWeek(arg) {
    var weeks = arr(D.weeks);
    if (!weeks.length) return "<h2>" + esc(T.this_week) + "</h2>" + empty(T.no_weeks);
    var w = null;
    if (arg) weeks.forEach(function (x) { if (x && x.id === arg) w = x; });
    if (!w) w = weeks[weeks.length - 1];
    var h = '<div class="toolbar"><h2>' + esc(w.current ? T.this_week : T.past_week) + '</h2><label class="small muted" for="week-select">' + esc(T.week_select) + '</label><select id="week-select">';
    weeks.slice().reverse().forEach(function (x) {
      h += '<option value="' + esc(x.id) + '"' + (x === w ? " selected" : "") + ">" + esc(weekLabel(x)) + "</option>";
    });
    h += "</select></div>";
    h += '<p class="muted small">' + esc(weekLabel(w)) + " · " + esc(T.week_sub) + "</p>";
    if (w.partial) h += '<div class="note">' + T.partial_note_html + "</div>";
    if (w.current) h += '<div class="note">' + esc(T.current_note) + "</div>";

    var potw = w.player_of_week;
    var potwSt = null;
    arr(w.standings).forEach(function (s) { if (s.player === potw) potwSt = s; });
    if (potw) {
      h += '<div class="banner"><div class="trophy" aria-hidden="true">🏆</div><div><div class="label">' +
        esc(w.current ? T.potw_so_far : T.potw) + '</div><div class="who">' + pname(potw) + "</div>" +
        (potwSt ? '<div class="meta">' + tr(potwSt.wins === 1 ? T.potw_meta_one : T.potw_meta_many, { pts: fmt(potwSt.points, 0), wins: fmt(potwSt.wins, 0) }) + "</div>" : "") +
        "</div></div>";
    } else {
      h += '<div class="note">' + esc(T.no_ranked_week) + "</div>";
    }

    h += '<div class="grid two"><section class="panel"><h3 class="pixel">' + esc(T.standings) + "</h3>" + standingsTable(w.standings) +
      '<p class="small muted">' + esc(T.points_note) + "</p></section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(T.fun_awards) + "</h3>" + awardsBlock(w.awards) + "</section></div>";
    h += "<h2>" + esc(T.categories) + "</h2>" + categoryGrid(w.boards, w.unranked);
    return h;
  }
  function funBlock(list, withHolder) {
    var h = '<div class="funawards">';
    list.forEach(function (a) {
      h += '<div class="funaward"><span class="icon" aria-hidden="true">' + esc(a.icon || "🎉") + '</span><div><div class="t">' + esc(a.title || "") +
        '</div><div class="small muted">' + esc(a.line || "") + "</div>" + (withHolder && a.player ? '<div class="who">' + pname(a.player) + "</div>" : "") + "</div></div>";
    });
    return h + "</div>";
  }
  function awardsBlock(aw) {
    aw = arr(aw);
    if (!aw.length) return empty(T.no_awards);
    var h = '<div class="awards">';
    aw.forEach(function (a) {
      h += '<div class="award" title="' + esc(a.blurb || "") + '"><span class="icon" aria-hidden="true">' + esc(a.icon || "🎉") + '</span><div><div class="t">' + esc(a.title || idText(a.id)) +
        "</div><div>" + pname(a.player) + '</div><div class="small muted">' + (isNum(a.value) ? fmtAuto(a.value) + " " + esc(a.unit || "") : "") +
        (a.blurb ? " · " + esc(a.blurb) : "") + "</div></div></div>";
    });
    return h + "</div>";
  }

  // ------------------------------------------------------------------ geral
  function viewAlltime() {
    var at = obj(D.alltime);
    var h = "<h2>" + esc(T.alltime) + "</h2>";
    h += '<p class="muted small">' + (D.tracker_start ? tr(T.alltime_sub_date, { date: fmtDate(D.tracker_start, true) }) : esc(T.alltime_sub) + ".") + "</p>";
    h += '<div class="grid two"><section class="panel"><h3 class="pixel">' + esc(T.overall_standings) + "</h3>" + standingsTable(at.standings) + "</section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(T.hall_of_fame) + "</h3>";
    var hof = arr(D.hall_of_fame);
    if (!hof.length) h += empty(T.hof_empty);
    else {
      h += '<div class="table-wrap"><table><thead><tr><th>' + esc(T.th_week) + "</th><th>" + esc(T.th_potw) + '</th><th class="num">' + esc(T.th_points) + "</th></tr></thead><tbody>";
      hof.slice().reverse().forEach(function (x) {
        h += "<tr><td>" + (x.week ? '<a href="#semana/' + esc(encodeURIComponent(x.week)) + '">' + fmtDate(x.week, true) + "</a>" : "—") + "</td><td>👑 " + pname(x.player) +
          '</td><td class="num">' + fmt(x.points, 0) + "</td></tr>";
      });
      h += "</tbody></table></div>";
    }
    h += "</section></div>";
    h += "<h2>" + esc(T.categories) + "</h2>" + categoryGrid(at.boards, at.unranked);
    return h;
  }

  // ------------------------------------------------------------------ pvp
  function viewPvp() {
    var p = obj(D.pvp);
    var methods = arr(p.methods);
    var mById = {};
    methods.forEach(function (m) { mById[m.id] = m; });
    var h = "<h2>" + esc(T.pvp_title) + "</h2>";
    h += '<div class="note">' + esc(T.pvp_note) + "</div>";
    h += '<div class="grid tiles"><div class="tile"><div class="v">' + fmt(p.fights, 0) + '</div><div class="k">' + esc(T.pvp_kills_recorded) + "</div></div>" +
      '<div class="tile"><div class="v">' + fmt(arr(p.ratings).length, 0) + '</div><div class="k">' + esc(T.pvp_players_rated) + "</div></div></div>";

    var ratings = arr(p.ratings);
    h += '<section class="panel"><h3 class="pixel">' + esc(T.pvp_ranking) + "</h3>";
    if (!ratings.length) h += empty(T.ratings_empty);
    else {
      // visão simples: posição, jogador, rating (Bradley-Terry arredondado), vitórias e derrotas
      h += '<div class="table-wrap"><table class="pvp-simple"><thead><tr><th>#</th><th>' + esc(T.th_player) + '</th><th class="num">' + esc(T.th_rating) +
        '</th><th class="num">' + esc(T.th_wins) + '</th><th class="num">' + esc(T.th_losses) + "</th></tr></thead><tbody>";
      ratings.forEach(function (r) {
        var un = !isNum(r.rank);
        h += "<tr" + (un ? ' class="unranked"' : ' class="top' + esc(r.rank) + '"') + '><td class="rankcell">' + (un ? "—" : medal(r.rank)) + "</td><td>" + pname(r.player) + "</td>" +
          '<td class="num"><b>' + fmt(r.bt, 0) + '</b></td><td class="num">' + fmt(r.wins, 0) + '</td><td class="num">' + fmt(r.losses, 0) + "</td></tr>";
      });
      h += "</tbody></table></div>";

      // para os curiosos: todas as colunas e as explicações dos métodos
      function mt(id, fb) { return esc((mById[id] && mById[id].title) || fb); }
      h += '<details class="curious"><summary>' + esc(T.curious) + '</summary><p class="small muted">' + esc(T.curious_note) + "</p>" +
        '<div class="table-wrap"><table><thead><tr><th>' + esc(T.th_player) + '</th><th class="num">' + esc(T.th_fights) + '<span class="sub">' + esc(T.th_counted) + "</span></th>" +
        '<th class="num">' + mt("bt", "Bradley-Terry") + '<span class="sub">' + esc(T.th_bt_sub) + "</span></th>" +
        '<th class="num">' + mt("elo", "Elo simples") + "</th>" +
        '<th class="num">' + mt("elo_af", "Elo antifarm") + "</th>" +
        '<th class="num">' + mt("glicko", "Glicko-2") + '<span class="sub">' + esc(T.th_glicko_sub) + "</span></th></tr></thead><tbody>";
      ratings.forEach(function (r) {
        h += "<tr><td>" + pname(r.player) + "</td>" +
          '<td class="num">' + fmt(r.fights, 0) + '<span class="sub">' + fmt(r.counted, 0) + "</span></td>" +
          '<td class="num">' + fmt(r.bt, 0) + '<span class="sub">' + (isNum(r.bt_win_pct) ? fmt(r.bt_win_pct, 0) + "%" : "—") + "</span></td>" +
          '<td class="num">' + fmt(r.elo, 0) + "</td>" +
          '<td class="num">' + fmt(r.elo_af, 0) + "</td>" +
          '<td class="num">' + fmt(r.glicko, 0) + (isNum(r.glicko_rd) ? " ±" + fmt(r.glicko_rd, 0) : "") + "</td></tr>";
      });
      h += "</tbody></table></div>";
      if (methods.length) {
        h += "<h4>" + esc(T.what_are_these) + "</h4>";
        methods.forEach(function (m) {
          h += "<details><summary>" + esc(m.title || m.id) + (m.decides_rank ? esc(T.decides_rank) : "") + '</summary><p class="small">' + esc(m.desc || T.no_desc) + "</p></details>";
        });
      }
      h += "</details>";
    }
    h += "</section>";

    var tf = arr(p.too_few);
    h += '<section class="panel"><h3 class="pixel">' + esc(T.too_few_title) + "</h3>";
    if (!tf.length) h += empty(T.too_few_empty);
    else {
      h += '<p class="small muted">' + esc(T.too_few_note) + '</p><ul class="firsts">';
      tf.forEach(function (t) { h += "<li>" + pname(t.player) + '<span class="date">' + plural(t.fights, T.fight_one, T.fight_many) + "</span></li>"; });
      h += "</ul>";
    }
    h += "</section>";

    h += '<div class="grid two"><section class="panel"><h3 class="pixel">' + esc(T.matrix_title) + "</h3>" + matrixBlock(p.matrix) + "</section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(T.nemesis_title) + "</h3>";
    var nem = arr(p.nemesis);
    if (!nem.length) h += empty(T.nemesis_empty);
    else {
      h += '<p class="small muted">' + esc(T.nemesis_note) + '</p><div class="table-wrap"><table><thead><tr><th>' + esc(T.th_player) + "</th><th>" + esc(T.th_nemesis) + '</th><th class="num">' + esc(T.th_kills) + "</th></tr></thead><tbody>";
      nem.forEach(function (n) { h += "<tr><td>" + pname(n.player) + "</td><td>" + pname(n.nemesis) + '</td><td class="num">' + fmt(n.kills, 0) + "</td></tr>"; });
      h += "</tbody></table></div>";
    }
    h += "</section></div>";
    return h;
  }
  function matrixBlock(m) {
    m = obj(m);
    var ps = arr(m.players), k = arr(m.kills);
    if (!ps.length || !k.length) return empty(T.matrix_empty);
    var max = 0;
    k.forEach(function (row) { arr(row).forEach(function (v) { if (isNum(v) && v > max) max = v; }); });
    var h = '<p class="small muted">' + esc(T.matrix_note) + '</p><div class="table-wrap"><table class="matrix"><thead><tr><th class="small muted" style="text-align:right;vertical-align:bottom">' + esc(T.matrix_corner) + "</th>";
    ps.forEach(function (p) { h += '<th class="col"><div>' + pname(p) + "</div></th>"; });
    h += "</tr></thead><tbody>";
    ps.forEach(function (killer, i) {
      h += '<tr><th class="row">' + pname(killer) + "</th>";
      ps.forEach(function (victim, j) {
        var v = arr(k[i])[j];
        if (i === j) { h += '<td class="cell self" title="' + esc(T.matrix_self) + '"></td>'; return; }
        var a = isNum(v) && v > 0 && max > 0 ? 0.18 + 0.82 * (v / max) : 0;
        var bg = a ? "rgba(224,72,56," + a.toFixed(2) + ")" : "#1d1f24";
        h += '<td class="cell" style="background:' + bg + '" title="' + esc(fill(T.matrix_cell, { killer: killer, victim: victim, n: isNum(v) ? fmt(v, 0) : 0 })) + '">' + (isNum(v) && v > 0 ? fmt(v, 0) : "") + "</td>";
      });
      h += "</tr>";
    });
    return h + "</tbody></table></div>";
  }

  // ------------------------------------------------------------------ bestiário
  function viewBestiary(arg) {
    var B = D.bestiary && typeof D.bestiary === "object" ? D.bestiary : null;
    var player = arg || "";
    var h = '<div class="toolbar"><h2>🐾 ' + esc(T.bestiary) + "</h2>" + scopeSelect("bestiario", player) + "</div>";
    if (!B) return h + '<section class="panel">' + empty(T.bestiary_missing) + "</section>";
    var mobs = arr(B.mobs).filter(function (m) { return m && m.id !== undefined; });
    var total = isNum(B.total) ? B.total : mobs.length;
    // chefes primeiro, depois por nome exibido (ordem estável)
    mobs = mobs.map(function (m, i) { return { m: m, i: i, n: nm("mobs", m.id) }; }).sort(function (a, b) {
      if (!!a.m.boss !== !!b.m.boss) return a.m.boss ? -1 : 1;
      var c = a.n.localeCompare(b.n, LOCALE, { sensitivity: "base" });
      return c || a.i - b.i;
    }).map(function (x) { return x.m; });

    if (player) {
      var bp = obj(obj(B.players)[player]);
      if (!PL[player] && !obj(B.players)[player]) return h + '<div class="note">' + tr(T.player_not_found_short, { name: esc(player) }) + "</div>";
      var kills = obj(bp.kills);
      var found = isNum(bp.found) ? bp.found : mobs.filter(function (m) { return (kills[m.id] || 0) > 0; }).length;
      h += completion(found, total, bp.pct, tr(T.bestiary_player_completion, { found: fmt(found, 0), total: fmt(total, 0), player: pname(player) }));
      h += '<p class="small muted">' + tr(T.bestiary_note_player, { player: esc(player) }) + "</p>";
      if (!mobs.length) return h + empty(T.bestiary_none);
      h += '<div class="mobgrid">' + mobs.map(function (m) { return mobTile(m, isNum(kills[m.id]) ? kills[m.id] : 0, player); }).join("") + "</div>";
      return h;
    }
    var sf = isNum(B.found) ? B.found : mobs.filter(function (m) { return (m.kills || 0) > 0; }).length;
    h += completion(sf, total, B.pct, tr(T.bestiary_completion, { found: fmt(sf, 0), total: fmt(total, 0) }));
    h += '<p class="small muted">' + esc(T.bestiary_note_server) + "</p>";
    if (!mobs.length) return h + empty(T.bestiary_none);
    h += '<div class="mobgrid">' + mobs.map(function (m) { return mobTile(m, isNum(m.kills) ? m.kills : 0, null); }).join("") + "</div>";
    return h;
  }
  // imagem do mob (mobs/<id>.png); bloqueado = silhueta preta; se não carregar, some
  function mobImg(m) {
    if (typeof m.id !== "string" || !/^[a-z0-9_\-]+$/i.test(m.id)) return "";
    return '<div class="mimgbox"><img class="mimg" src="mobs/' + encodeURIComponent(m.id) + '.png" alt="" loading="lazy" decoding="async"></div>';
  }
  function mobImgFallback(img) {
    var box = img.parentNode;
    if (box && box.classList && box.classList.contains("mimgbox") && box.parentNode) box.parentNode.removeChild(box);
    else img.style.display = "none";
  }
  function mobTile(m, kills, player) {
    var locked = !(kills > 0);
    var cls = "mtile" + (m.boss ? " boss" : "") + (locked ? " locked" : "");
    var crown = m.boss ? '<span class="crown" title="' + esc(T.boss) + '" aria-label="' + esc(T.boss) + '">👑</span>' : "";
    if (locked) {
      return '<div class="' + cls + '"><div class="mhead">' + crown + '<span class="mname">' + esc(T.locked_name) + '</span><span class="lock" aria-hidden="true">🔒</span></div>' + mobImg(m) +
        '<div class="mmeta">' + esc(T.locked_text) + "</div></div>";
    }
    var name = nm("mobs", m.id);
    var first = m.first && typeof m.first === "object" ? m.first : null;
    var top = m.top && typeof m.top === "object" ? m.top : null;
    var h = '<div class="' + cls + '"><div class="mhead">' + crown + '<span class="mname" title="' + esc(name) + '">' + esc(name) + "</span></div>" + mobImg(m) +
      '<div class="mkills"><b>' + fmt(kills, 0) + "</b> " + esc(kills === 1 ? T.kills_one : T.kills_many) + "</div>";
    if (player) {
      if (isNum(m.kills)) h += '<div class="mmeta">' + tr(T.server_kills, { n: fmt(m.kills, 0) }) + "</div>";
      if (first && first.player === player) h += '<div class="mmeta hl">' + esc(T.first_on_server) + "</div>";
      if (top && top.player === player) h += '<div class="mmeta hl">' + esc(T.top_on_server) + "</div>";
    } else {
      if (first) h += '<div class="mmeta">' + tr(T.first_killer, { player: pname(first.player), date: fmtDate(first.date) }) + "</div>";
      if (top) h += '<div class="mmeta">' + tr(T.top_killer, { player: pname(top.player), n: fmt(top.kills, 0) }) + "</div>";
    }
    return h + "</div>";
  }

  // ------------------------------------------------------------------ colecionador
  function safeIcon(src) {
    // só caminhos relativos do próprio site (nada de URLs externas)
    return typeof src === "string" && src && !/[:\\]/.test(src) && !/^\/\//.test(src) ? src : null;
  }
  function initials(name) {
    var words = String(name || "").split(/[\s\-]+/).filter(function (w) { return w && !/^(de|da|do|das|dos|e|of|the|a|o)$/i.test(w); });
    if (!words.length) return "?";
    if (words.length >= 2) return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
    return cap(words[0].slice(0, 2));
  }
  function iconHtml(item, name) {
    var src = safeIcon(item.icon);
    var ini = initials(name);
    if (!src) return '<span class="ico txt" aria-hidden="true">' + esc(ini) + "</span>";
    return '<img class="ico" src="' + esc(src) + '" alt="" width="32" height="32" loading="lazy" data-ini="' + esc(ini) + '">';
  }
  function iconFallback(img) {
    var s = document.createElement("span");
    s.className = "ico txt";
    s.setAttribute("aria-hidden", "true");
    s.textContent = img.getAttribute("data-ini") || "?";
    if (img.parentNode) img.parentNode.replaceChild(s, img);
  }
  function itemTile(it, opts) {
    opts = opts || {};
    var name = nm("items", it.id);
    var ex = typeof it.exclusive === "string" && it.exclusive ? it.exclusive : null;
    var first = it.first && typeof it.first === "object" ? it.first : null;
    var h = '<div class="itile' + (ex ? " excl" : "") + (opts.small ? " small" : "") + '" data-s="' + esc(normalize(name + " " + idText(it.id))) + '" data-ex="' + (ex ? "1" : "0") + '">';
    if (ex && !opts.small) h += '<div class="ribbon" title="' + esc(fill(T.exclusive_of, { player: ex })) + '">' + tr(T.exclusive_of, { player: esc(ex) }) + "</div>";
    h += '<div class="irow">' + iconHtml(it, name) + '<span class="iname" title="' + esc(name) + '">' + esc(name) + "</span></div>";
    if (!opts.small) {
      if (isNum(it.players)) h += '<div class="imeta">' + plural(it.players, T.players_one, T.players_many) + "</div>";
      if (first) h += '<div class="imeta">' + tr(T.first_item, { player: pname(first.player), date: fmtDate(first.date) }) + "</div>";
    }
    return h + "</div>";
  }
  function groupItems(C, items) {
    var cats = arr(C.categories).filter(function (c) { return c && c.id !== undefined; });
    var known = {};
    cats.forEach(function (c) { known[c.id] = true; });
    var groups = cats.map(function (c) { return { id: c.id, name: c.name || idText(c.id), items: [] }; });
    var other = { id: "_outros", name: T.other_cat, items: [] };
    var byId = {};
    groups.forEach(function (g) { byId[g.id] = g; });
    items.forEach(function (it) { (known[it.cat] ? byId[it.cat] : other).items.push(it); });
    groups.push(other);
    return groups.filter(function (g) { return g.items.length; });
  }
  function collectorControls() {
    return '<div class="filters"><label class="sr" for="col-q">' + esc(T.search_label) + '</label><input type="search" id="col-q" placeholder="' + esc(T.search_ph) + '" value="' + esc(colState.q) + '" autocomplete="off">' +
      '<label class="check"><input type="checkbox" id="col-excl"' + (colState.excl ? " checked" : "") + "> " + esc(T.only_exclusive) + "</label></div>";
  }
  function collectorGroups(groups) {
    if (!groups.length) return empty(T.no_items);
    var h = '<div id="col-groups">';
    groups.forEach(function (g) {
      h += '<section class="igroup"><h3 class="pixel">' + esc(g.name) + ' <span class="gcount muted small" data-total="' + g.items.length + '">(' + fmt(g.items.length, 0) + ")</span></h3>" +
        '<div class="itemgrid">' + g.items.map(function (it) { return itemTile(it); }).join("") + "</div></section>";
    });
    return h + '<p class="empty" id="col-nomatch" hidden>' + esc(T.no_match) + "</p></div>";
  }
  var NEW_CAP = 24;
  function viewCollector(arg) {
    var C = D.collector && typeof D.collector === "object" ? D.collector : null;
    var player = arg || "";
    var h = '<div class="toolbar"><h2>🎒 ' + esc(T.collector) + "</h2>" + scopeSelect("colecionador", player) + "</div>";
    if (!C) return h + '<section class="panel">' + empty(T.collector_missing) + "</section>";
    var items = arr(C.items).filter(function (it) { return it && it.id !== undefined; });
    var itemById = {};
    items.forEach(function (it) { itemById[it.id] = it; });
    var total = isNum(C.total) ? C.total : null;
    if (C.since) h += '<div class="note">' + tr(T.collector_since, { date: fmtDate(C.since) }) + "</div>";

    if (player) {
      var cp = obj(obj(C.players)[player]);
      if (!PL[player] && !obj(C.players)[player]) return h + '<div class="note">' + tr(T.player_not_found_short, { name: esc(player) }) + "</div>";
      var mine = arr(cp.items).map(function (id) { return itemById[id] || { id: id }; });
      var found = isNum(cp.found) ? cp.found : mine.length;
      h += completion(found, total, cp.pct, tr(T.collector_player_completion, { found: fmt(found, 0), total: total === null ? "—" : fmt(total, 0), player: pname(player) }));
      var nw = arr(cp.new_week);
      h += '<section class="panel newstrip"><h3 class="pixel">' + esc(T.new_this_week) + "</h3>" +
        (nw.length ? '<div class="strip">' + nw.slice(0, NEW_CAP).map(function (id) { return itemTile(itemById[id] || { id: id }, { small: true }); }).join("") +
          (nw.length > NEW_CAP ? '<span class="more" title="' + esc(fill(T.more_items, { n: fmt(nw.length - NEW_CAP, 0) })) + '">+' + fmt(nw.length - NEW_CAP, 0) + "</span>" : "") + "</div>" : empty(T.new_none)) + "</section>";
      if (!mine.length) return h + empty(T.no_items);
      return h + collectorControls() + collectorGroups(groupItems(C, mine));
    }
    var sf = isNum(C.found) ? C.found : items.length;
    h += completion(sf, total, C.pct, tr(T.collector_completion, { found: fmt(sf, 0), total: total === null ? "—" : fmt(total, 0) }));
    if (!items.length) return h + empty(T.no_items);
    return h + collectorControls() + collectorGroups(groupItems(C, items));
  }
  function bindCollector() {
    var q = document.getElementById("col-q"), ex = document.getElementById("col-excl");
    if (!q || !ex) return;
    function apply() {
      colState.q = q.value;
      colState.excl = ex.checked;
      var needle = normalize(q.value.trim());
      var any = false;
      var groups = app.querySelectorAll("#col-groups .igroup");
      for (var i = 0; i < groups.length; i++) {
        var tiles = groups[i].querySelectorAll(".itile"), vis = 0;
        for (var j = 0; j < tiles.length; j++) {
          var t = tiles[j];
          var ok = (!needle || (t.getAttribute("data-s") || "").indexOf(needle) >= 0) && (!colState.excl || t.getAttribute("data-ex") === "1");
          t.hidden = !ok;
          if (ok) vis++;
        }
        groups[i].hidden = vis === 0;
        var gc = groups[i].querySelector(".gcount");
        if (gc) gc.textContent = "(" + (vis === tiles.length ? fmt(vis, 0) : fmt(vis, 0) + "/" + fmt(tiles.length, 0)) + ")";
        if (vis) any = true;
      }
      var nm_ = document.getElementById("col-nomatch");
      if (nm_) nm_.hidden = any;
    }
    q.addEventListener("input", apply);
    ex.addEventListener("change", apply);
    apply();
  }

  // ------------------------------------------------------------------ riqueza
  function wUnit() { return (D.wealth && typeof D.wealth.unit === "string" && D.wealth.unit) || T.wealth_unit; }
  function approx(v) { return isNum(v) ? tr(T.approx, { v: fmt(v, 0) }) : "—"; }
  function wealthBar(r) {
    var parts = [["carried", r.carried_pct, "gold"], ["stored", r.stored_pct, "blue"], ["built", r.built_pct, "grass"]];
    var h = '<div class="stack wstack">';
    parts.forEach(function (x) {
      if (isNum(x[1]) && x[1] > 0) h += '<span class="w-' + x[2] + '" style="width:' + Math.min(100, x[1]).toFixed(1) + '%" title="' + esc(T[x[0]] + " (" + T[x[0] + "_desc"] + "): " + fmt(x[1], 0) + "%") + '"></span>';
    });
    return h + "</div>";
  }
  function wealthLegend() {
    return '<div class="legend">' + [["carried", "gold"], ["stored", "blue"], ["built", "grass"]].map(function (x) {
      return '<span><i class="w-' + x[1] + '"></i><b>' + esc(T[x[0]]) + "</b> (" + esc(T[x[0] + "_desc"]) + ")</span>";
    }).join("") + "</div>";
  }
  function valuableChips(v) {
    v = obj(v);
    var out = T.valuables.filter(function (x) { return isNum(v[x[0]]) && v[x[0]] > 0; }).map(function (x) {
      var n = v[x[0]];
      return '<span class="vchip" title="' + esc(fmt(n, 0) + " " + (n === 1 ? x[2] : x[3])) + '">' + x[1] + " " + fmt(n, 0) + " " + esc(n === 1 ? x[2] : x[3]) + "</span>";
    });
    return out.length ? '<div class="vchips">' + out.join("") + "</div>" : '<span class="muted">—</span>';
  }
  function growthHtml(g) {
    if (!isNum(g)) return '<span class="muted">—</span>';
    var since = D.wealth && D.wealth.since ? fmtDate(D.wealth.since) : "—";
    var cls = g > 0 ? "up" : g < 0 ? "down" : "muted";
    var v = (g > 0 ? "+" : g < 0 ? "−" : "±") + fmt(Math.abs(g), 0);
    return '<span class="growth ' + cls + '">' + tr(T.growth_since, { v: v, date: since }) + "</span>";
  }
  function wealthIntro(W) {
    return '<div class="note"><p>' + esc(T.wealth_explain) + "</p><p class=\"small\">" +
      (W.as_of ? tr(T.wealth_asof, { date: fmtDate(W.as_of) }) + " " : "") + esc(T.wealth_rounded) + " " + esc(T.wealth_standing) + " " + esc(T.wealth_privacy) + "</p></div>";
  }
  function viewWealth() {
    var W = D.wealth && typeof D.wealth === "object" ? D.wealth : null;
    var h = "<h2>💰 " + esc(T.wealth) + "</h2>";
    if (!W) return h + '<section class="panel">' + empty(T.wealth_missing) + "</section>";
    h += wealthIntro(W);
    h += '<div class="grid tiles"><div class="tile"><div class="v">' + approx(W.server_total) + '</div><div class="k">' + esc(T.server_total) + " · " + esc(wUnit()) + "</div></div>" +
      '<div class="tile"><div class="v">' + approx(W.unattributed) + (isNum(W.unattributed_pct) ? ' <span class="small">(' + fmt(W.unattributed_pct, 0) + "%)</span>" : "") +
      '</div><div class="k">' + esc(T.unattributed) + '</div><div class="k small">' + esc(T.unattributed_note) + "</div></div></div>";
    var rows = arr(W.players).filter(function (r) { return r && r.player !== undefined && isNum(r.total); });
    if (!rows.length) return h + '<section class="panel">' + empty(T.wealth_none) + "</section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(T.wealth_compare) + "</h3>" + wealthLegend() + wealthBars(rows, W) + "</section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(T.wealth_blocks) + '</h3><p class="small muted">' + esc(T.wealth_blocks_note) + "</p>" + wealthBlocks(rows) + "</section>";
    var hist = arr(W.history);
    if (hist.length >= 3) h += '<section class="panel"><h3 class="pixel">' + esc(T.wealth_history) + "</h3>" + wealthLines(rows, hist) + "</section>";
    h += '<section class="panel"><details><summary>' + esc(T.see_more) + " · " + esc(T.wealth_ranking) + "</summary>";
    h += '<div class="table-wrap"><table class="wealth"><thead><tr><th>#</th><th>' + esc(T.th_player) + '</th><th class="num">' + esc(T.th_total) + "</th><th>" + esc(T.th_composition) +
      "</th><th>" + esc(T.th_valuables) + '</th><th class="num">' + esc(T.th_growth) + "</th></tr></thead><tbody>";
    rows.forEach(function (r) {
      h += '<tr class="top' + esc(r.rank) + '"><td class="rankcell">' + medal(r.rank) + "</td><td>" + pname(r.player) + '</td><td class="num"><b>' + approx(r.total) + "</b></td>" +
        '<td class="wbar">' + wealthBar(r) + "</td><td>" + valuableChips(r.valuables) + '</td><td class="num">' + growthHtml(r.growth) + "</td></tr>";
    });
    return h + "</tbody></table></div></details></section>";
  }
  var WCOLORS = ["#4fd1c5", "#f6ad55", "#b794f4", "#68d391", "#fc8181", "#63b3ed", "#f6e05e", "#ed64a6", "#a0aec0", "#9ae6b4"];
  // barras horizontais na mesma escala (linear): dá para ver o tamanho da diferença
  function wealthBars(rows, W) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.total; }).concat([isNum(W.unattributed) ? W.unattributed : 0, 1]));
    var h = '<div class="wbars">';
    rows.forEach(function (r) {
      var w = 100 * r.total / max, seg = "";
      [["carried_pct", "gold"], ["stored_pct", "blue"], ["built_pct", "grass"]].forEach(function (x) {
        if (isNum(r[x[0]]) && r[x[0]] > 0) seg += '<span class="w-' + x[1] + '" style="width:' + r[x[0]] + '%"></span>';
      });
      h += '<div class="wrow"><div class="wname">' + medal(r.rank) + " " + pname(r.player) + '</div><div class="wtrack"><div class="wfill" style="width:' + Math.max(w, .6).toFixed(2) + '%">' + seg +
        '</div></div><div class="wval">' + fmt(r.total, 0) + "</div></div>";
    });
    if (isNum(W.unattributed) && W.unattributed > 0) {
      h += '<div class="wrow wnone"><div class="wname">' + esc(T.unattributed_cap) + '</div><div class="wtrack"><div class="wfill" style="width:' + (100 * W.unattributed / max).toFixed(2) +
        '%"><span class="w-none" style="width:100%"></span></div></div><div class="wval">' + fmt(W.unattributed, 0) + "</div></div>";
    }
    return h + '</div><p class="small muted">' + esc(T.wealth_points_note) + "</p>";
  }
  // "Se fosse tudo em blocos de diamante": 1 bloco = 72 pontos (9 diamantes); totais pequenos em ouro/ferro
  function wealthBlocks(rows) {
    var h = '<div class="wblocks">';
    rows.forEach(function (r) {
      var kind = r.total >= 72 ? ["diamond_block", 72, T.blk_diamond] : r.total >= 13.5 ? ["gold_block", 13.5, T.blk_gold] : ["iron_block", 9, T.blk_iron];
      var n = r.total / kind[1], full = Math.floor(n), part = n - full, icons = "";
      for (var i = 0; i < full; i++) icons += '<img src="icons/' + kind[0] + '.png" alt="" loading="lazy">';
      if (part >= 0.1 || full === 0) icons += '<img class="part" src="icons/' + kind[0] + '.png" alt="" loading="lazy" style="opacity:' + Math.max(.25, part).toFixed(2) + '">';
      var cnt = full + (part >= 0.5 ? 1 : 0);
      h += '<div class="wbrow"><div class="wname">' + pname(r.player) + '<div class="small muted">' + tr(Math.max(cnt, 1) === 1 ? T.blk_count_one : T.blk_count, { n: fmt(Math.max(cnt, 1), 0), kind: kind[2] }) + '</div></div><div class="wbicons" title="' +
        esc(tr(T.blk_count, { n: fmt(n, 1), kind: kind[2] })) + '">' + icons + "</div></div>";
    });
    return h + "</div>";
  }
  // linhas: riqueza de cada jogador por dia
  function wealthLines(rows, hist) {
    var W0 = 640, H0 = 240, L = 62, R = 12, Tp = 12, B = 30;
    var players = rows.map(function (r) { return r.player; });
    var max = 1;
    hist.forEach(function (d) { players.forEach(function (p) { var v = obj(d.totals)[p]; if (isNum(v) && v > max) max = v; }); });
    var step = Math.pow(10, Math.floor(Math.log10(max))), top = Math.ceil(max / step) * step;
    var x = function (i) { return L + (W0 - L - R) * (hist.length === 1 ? 0 : i / (hist.length - 1)); };
    var y = function (v) { return Tp + (H0 - Tp - B) * (1 - v / top); };
    var svg = '<svg class="wlines" viewBox="0 0 ' + W0 + " " + H0 + '" role="img" aria-label="' + esc(T.wealth_history) + '">';
    for (var g = 0; g <= 4; g++) {
      var gv = top * g / 4;
      svg += '<line x1="' + L + '" x2="' + (W0 - R) + '" y1="' + y(gv) + '" y2="' + y(gv) + '" class="grid"/><text x="' + (L - 6) + '" y="' + (y(gv) + 4) + '" text-anchor="end">' + esc(fmt(gv, 0)) + "</text>";
    }
    hist.forEach(function (d, i) { svg += '<text x="' + x(i) + '" y="' + (H0 - 8) + '" text-anchor="' + (i === hist.length - 1 ? "end" : i === 0 ? "start" : "middle") + '">' + esc(fmtDate(d.date, true).slice(0, 5)) + "</text>"; });
    var legend = '<div class="legend">';
    players.forEach(function (p, k) {
      var c = WCOLORS[k % WCOLORS.length], pts = [];
      hist.forEach(function (d, i) { var v = obj(d.totals)[p]; if (isNum(v)) pts.push(x(i).toFixed(1) + "," + y(v).toFixed(1)); });
      svg += '<polyline points="' + pts.join(" ") + '" fill="none" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"><title>' + esc(shortName(p)) + "</title></polyline>";
      legend += '<span><i style="background:' + c + '"></i>' + esc(shortName(p)) + "</span>";
    });
    return '<div class="wlines-wrap">' + svg + "</svg></div>" + legend + "</div>";
  }
  function playerWealth(p) {
    var w = p.wealth && typeof p.wealth === "object" ? p.wealth : null;
    if (!w) return empty(T.wealth_player_none);
    return "<p>" + trH(T.wealth_player_rank_html, { rank: medal(w.rank), v: fmt(w.total, 0), unit: esc(wUnit()) }) + "</p>" +
      wealthBar(w) + wealthLegend() + valuableChips(w.valuables) + '<p class="small">' + growthHtml(w.growth) + ' · <a href="#riqueza">' + esc(T.see_wealth) + "</a></p>";
  }

  // ------------------------------------------------------------------ conquistas
  // barra de progresso de uma medalha (do nível atual até o próximo)
  function medalProgress(m, def) {
    var order = tierOrder(), tiers = arr(def && def.tiers);
    var idx = order.indexOf(m.tier);
    var prev = idx >= 0 && isNum(tiers[idx]) ? tiers[idx] : 0;
    var next = isNum(m.next) ? m.next : (isNum(tiers[idx + 1]) ? tiers[idx + 1] : null);
    if (next === null || idx === order.length - 1) return '<div class="mtier max">✨ ' + esc(T.max_tier) + "</div>";
    var v = isNum(m.value) ? m.value : 0;
    var frac = Math.max(0, Math.min(1, (v - prev) / ((next - prev) || 1)));
    var vs = Math.abs(v) < 10000 ? fmtAuto(v) : shortNum(v), ns = Math.abs(next) < 10000 ? fmtAuto(next) : shortNum(next);
    return '<div class="mprog" title="' + esc(fill(T.medal_progress_title, { v: vs, next: ns })) + '"><span style="width:' + (frac * 100).toFixed(0) + '%"></span></div>' +
      '<div class="mnum">' + tr(T.medal_progress, { v: vs, next: ns }) + "</div>";
  }
  function badgeDefMap() { var m = {}; arr(D.badge_defs).forEach(function (d) { if (d && d.id) m[d.id] = d; }); return m; }

  function viewBadges() {
    var defs = arr(D.badge_defs), order = tierOrder();
    var stats = obj(obj(D.badge_stats).tiers), sstats = obj(obj(D.badge_stats).secrets);
    var h = "<h2>" + esc(T.achievements) + "</h2>";

    // (a) as medalhas do servidor
    h += '<h3 class="pixel sect">' + esc(T.medals_title) + '</h3><p class="small muted">' + esc(T.medals_note) + "</p>";
    if (!defs.length) h += empty(T.no_badges_defined);
    else {
      h += '<div class="grid medaldefs">';
      defs.forEach(function (d) {
        var t = arr(d.tiers), st = obj(stats[d.id]);
        h += '<section class="card medaldef"><h3>' + esc(d.label || idText(d.id)) + "</h3>" + (d.metric ? '<p class="desc">' + esc(d.metric) + "</p>" : "") + '<div class="tierrow">';
        order.forEach(function (tier, i) {
          var n = isNum(st[tier]) ? st[tier] : 0;
          h += '<div class="tcell ' + tier + (n ? "" : " none") + '">' + medalImg(medalSrc(d.id, tier), "m40", (d.label || d.id) + " — " + T.tiers[tier], T.tier_letters[tier], 40) +
            '<div class="tname">' + esc(T.tiers[tier]) + '</div><div class="tthr">' + (isNum(t[i]) ? shortNum(t[i]) : "—") + '</div><div class="tcount">' + tr(T.tier_players, { n: fmt(n, 0) }) + "</div></div>";
        });
        h += "</div></section>";
      });
      h += "</div>";
    }

    // (b) medalhas secretas
    var sdefs = arr(D.secret_defs).filter(function (x) { return x && x.id; });
    if (sdefs.length) {
      h += '<h3 class="pixel sect">' + esc(T.secrets_title) + '</h3><p class="small muted">' + esc(T.secrets_note) + '</p><div class="secretgrid">';
      sdefs.forEach(function (x) {
        var n = isNum(sstats[x.id]) ? sstats[x.id] : 0;
        h += n > 0 ? secretTile(x, plural(n, T.secret_players_one, T.secret_players_many)) : secretLocked(T.secret_locked);
      });
      h += "</div>";
    }

    // prêmios divertidos (de todos os tempos)
    if (arr(D.fun_awards).length) {
      h += '<h3 class="pixel sect">' + esc(T.fun_title) + '</h3><p class="small muted">' + esc(T.fun_note) + "</p>" + funBlock(arr(D.fun_awards), true);
    }

    // (c) estantes: uma linha por jogador com as medalhas conquistadas (nível mais alto)
    h += '<h3 class="pixel sect">' + esc(T.badge_shelves) + "</h3>";
    var players = arr(D.players).slice();
    if (!players.length) h += empty(T.no_players);
    else {
      players.sort(function (a, b) {
        var d = earnedCount(b) - earnedCount(a);
        return d || String(a.name).localeCompare(String(b.name), LOCALE, { sensitivity: "base" });
      });
      h += '<div class="shelves">';
      players.forEach(function (p) {
        var earned = arr(p.medals).length ? arr(p.medals).filter(function (m) { return m && m.tier; }) : arr(p.badges);
        earned = earned.slice().sort(function (a, b) { return order.indexOf(b.tier) - order.indexOf(a.tier); });
        var dm = badgeDefMap();
        var icons = earned.map(function (m) {
          var lbl = (dm[m.id] && dm[m.id].label) || m.label || idText(m.id);
          return medalImg(medalSrc(m.id, m.tier), "m28 " + esc(m.tier), lbl + " — " + (T.tiers[m.tier] || ""), T.tier_letters[m.tier] || "?", 28);
        }).join("");
        var sec = arr(p.secrets).map(function (id) {
          var sd = secretDef(id);
          return medalImg(secretSrc(id), "m28 secret", sd ? sd.label : idText(id), "★", 28);
        }).join("");
        var total = arr(p.medals).length || arr(D.badge_defs).length;
        h += '<div class="shelf"><div class="sname">' + pname(p.name) + '</div><div class="sicons">' + (icons + sec || '<span class="muted small">' + esc(T.no_badges_keep) + "</span>") +
          '</div><div class="scount">' + fmt(earned.length, 0) + "/" + fmt(total, 0) + "</div></div>";
      });
      h += "</div>";
    }

    h += "<h2>" + esc(T.server_firsts) + "</h2>" + firstsBlock();
    return h;
  }
  function earnedCount(p) { return arr(p.medals).length ? arr(p.medals).filter(function (m) { return m && m.tier; }).length : arr(p.badges).length; }
  function secretDef(id) { var r = null; arr(D.secret_defs).forEach(function (x) { if (x && x.id === id) r = x; }); return r; }
  function secretTile(x, extraHtml) {
    return '<div class="stile">' + medalImg(secretSrc(x.id), "m48", x.label || idText(x.id), "★", 48) + '<div><div class="slabel">' + esc(x.label || idText(x.id)) + "</div>" +
      (x.desc ? '<div class="sdesc">' + esc(x.desc) + "</div>" : "") + (extraHtml ? '<div class="scnt">' + extraHtml + "</div>" : "") + "</div></div>";
  }
  function secretLocked(text) {
    return '<div class="stile locked"><span class="slock" aria-hidden="true">🔒</span><div><div class="slabel">???</div><div class="sdesc">' + esc(text) + "</div></div></div>";
  }
  // grade de medalhas da ficha do jogador
  function playerMedals(p) {
    var dm = badgeDefMap(), order = tierOrder();
    var meds = arr(p.medals).length ? arr(p.medals) : arr(p.badges);
    var h = "";
    if (!meds.length) h += empty(T.no_badges);
    else {
      var earned = meds.filter(function (m) { return m && m.tier; }).length;
      h += '<p class="small muted">' + tr(T.medals_count, { n: fmt(earned, 0), total: fmt(meds.length, 0) }) + '</p><div class="medalgrid">';
      meds.forEach(function (m) {
        var def = dm[m.id] || {};
        var label = def.label || m.label || idText(m.id);
        var tier = order.indexOf(m.tier) >= 0 ? m.tier : null;
        h += '<div class="mcard ' + (tier || "off") + '" title="' + esc(label + (def.metric ? " — " + def.metric : "")) + '">' +
          medalImg(medalSrc(m.id, tier || order[0]), "m48", label, tier ? T.tier_letters[tier] : "?", 48) +
          '<div class="mbody"><div class="mlabel">' + esc(label) + '</div><div class="mtier">' + esc(tier ? T.tiers[tier] : T.medal_not_yet) + "</div>" + medalProgress(m, def) + "</div></div>";
      });
      h += "</div>";
    }
    var sdefs = arr(D.secret_defs).filter(function (x) { return x && x.id; });
    if (sdefs.length) {
      var mine = arr(p.secrets);
      h += "<h4>" + esc(T.secrets_title) + '</h4><div class="secretgrid">';
      sdefs.forEach(function (x) { h += mine.indexOf(x.id) >= 0 ? secretTile(x) : secretLocked(T.secret_locked_player); });
      h += "</div>";
    }
    var fun = arr(D.fun_awards).filter(function (a) { return a && a.player === p.name; });
    if (fun.length) h += "<h4>" + esc(T.fun_title) + "</h4>" + funBlock(fun, false);
    return h;
  }
  function firstsBlock() {
    var f = arr(D.firsts), before = arr(D.firsts_before), open = arr(D.firsts_open);
    var h = '<div class="grid two"><section class="panel"><h3 class="pixel">' + esc(T.firsts_hall) + "</h3>";
    if (!f.length && !before.length) h += empty(T.firsts_empty);
    else {
      h += '<ul class="firsts">';
      f.forEach(function (x) {
        h += "<li><b>" + esc(x.title || idText(x.id)) + "</b> " + pname(x.player) + '<span class="date"' +
          (x.approx ? ' title="' + esc(T.approx_title) + '"' : "") + ">" +
          (x.approx ? tr(T.by_date, { date: fmtDate(x.date, true) }) : fmtDate(x.date, true)) + "</span></li>";
      });
      before.forEach(function (x) {
        h += "<li><b>" + esc(x.title || idText(x.id)) + '</b><span class="date" title="' + esc(T.before_tracking_title) + '">' + esc(T.before_tracking) + "</span></li>";
      });
      h += "</ul>";
    }
    h += '</section><section class="panel"><h3 class="pixel">' + esc(T.still_open) + "</h3>";
    if (!open.length) h += empty(T.all_claimed);
    else {
      h += '<p class="small muted">' + esc(T.open_note) + '</p><ul class="firsts">';
      open.forEach(function (x) { h += "<li><b>" + esc(x.title || idText(x.id)) + '</b><span class="date">' + esc(T.not_yet) + "</span></li>"; });
      h += "</ul>";
    }
    return h + "</section></div>";
  }

  // ------------------------------------------------------------------ servidor
  var CAUSE_MAPS = ["causes", "mobs"];
  function viewServer() {
    var s = obj(D.server);
    var h = "<h2>" + esc(T.server_title) + "</h2>";
    var t = obj(s.totals);
    var keys = Object.keys(t);
    if (keys.length) {
      h += '<div class="grid tiles">';
      keys.forEach(function (k) {
        var l = T.totals[k] || ["", idText(k)];
        h += '<div class="tile"><div class="v">' + fmtAuto(t[k]) + '</div><div class="k">' + esc(l[0]) + " " + esc(l[1]) + "</div></div>";
      });
      h += "</div>";
    }

    h += '<div class="grid two">';
    // listas curtas: os 6 primeiros aparecem, o resto fica em "Ver mais"
    function topBars(rows, n) {
      rows = rows.slice().sort(function (a, b) { return (b.value || 0) - (a.value || 0); });
      if (rows.length <= n + 2) return bars(rows);
      return bars(rows.slice(0, n)) + "<details><summary>" + esc(T.see_more) + "</summary>" + bars(rows.slice(n), { max: rows[0].value }) + "</details>";
    }
    h += '<section class="panel"><h3 class="pixel">' + esc(T.mob_danger) + '</h3><p class="small muted">' + esc(T.mob_danger_note) + "</p>" +
      (arr(s.mob_danger).length ? topBars(arr(s.mob_danger).map(function (m) {
        var n = cap(nm("mobs", m.mob));
        return { label: esc(n), plain: n, value: m.deaths, cls: "red", title: fill(T.mob_danger_tip, { mob: n, deaths: fmtAuto(m.deaths) }) };
      }), 6) : empty()) + "</section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(T.death_causes) + "</h3>" +
      (arr(s.death_causes).length ? topBars(arr(s.death_causes).map(function (d) { var n = cap(nm(CAUSE_MAPS, d.cause)); return { label: esc(n), plain: n, value: d.n, cls: "grey" }; }), 6) : empty()) + "</section>";
    h += "</div>";
    var ex = obj(s.explosions);
    if (Object.keys(ex).length) {
      h += '<section class="panel"><h3 class="pixel">' + esc(T.explosions) + "</h3>" +
        '<div class="grid tiles"><div class="tile"><div class="v">' + fmtAuto(ex.count) + '</div><div class="k">' + esc(T.ex_count) + "</div></div>" +
        '<div class="tile"><div class="v">' + fmtAuto(ex.blocks) + '</div><div class="k">' + esc(T.ex_blocks) + "</div></div></div>";
      if (arr(ex.by_cause).length) {
        h += "<details><summary>" + esc(T.see_more) + "</summary><h4>" + esc(T.by_cause) + "</h4>" +
          bars(arr(ex.by_cause).map(function (c) {
            var n = cap(nm(CAUSE_MAPS, c.cause));
            return { label: esc(n), plain: n, value: c.n, cls: "gold" };
          }), { sort: true }) + "</details>";
      }
      h += "</section>";
    }

    h += '<section class="panel"><h3 class="pixel">' + esc(T.material_mix) + "</h3>" + materialMix(s.material_mix) + "</section>";

    var pd = arr(s.per_day);
    h += '<section class="panel"><h3 class="pixel">' + esc(T.per_day) + "</h3>";
    if (!pd.length) h += empty();
    else {
      h += svgColumns(pd.map(function (d) {
        return { label: fmtDate(d.day), value: d.active_hours, valueLabel: isNum(d.active_hours) ? fmt(d.active_hours, 1) : "—",
          title: fill(T.per_day_tip, { day: fmtDate(d.day, true), h: fmtAuto(d.active_hours), p: fmtAuto(d.players) }) };
      }), { label: T.per_day_chart });
      h += "<details><summary>" + esc(T.see_more) + '</summary><div class="table-wrap"><table><thead><tr><th>' + esc(T.th_day) + '</th><th class="num">' + esc(T.th_active_h) + '</th><th class="num">' + esc(T.th_players) +
        '</th><th class="num">' + esc(T.th_blocks_mined) + '</th><th class="num">' + esc(T.th_kills) + "</th></tr></thead><tbody>";
      pd.forEach(function (d) {
        h += "<tr><td>" + fmtDate(d.day, true) + '</td><td class="num">' + (isNum(d.active_hours) ? fmt(d.active_hours, 1) : "—") + '</td><td class="num">' + fmtAuto(d.players) +
          '</td><td class="num">' + fmtAuto(d.blocks_mined) + '</td><td class="num">' + fmtAuto(d.kills) + "</td></tr>";
      });
      h += "</tbody></table></div></details>";
    }
    h += "</section>";
    return h;
  }
  function materialMix(mm) {
    mm = arr(mm);
    if (!mm.length) return empty();
    var fams = [];
    mm.forEach(function (d) { Object.keys(obj(d.families)).forEach(function (f) { if (fams.indexOf(f) < 0) fams.push(f); }); });
    var h = '<div class="legend">' + fams.map(function (f, i) { return '<span><i style="background:' + familyColor(f, i) + '"></i>' + esc(nm("families", f)) + "</span>"; }).join("") + "</div>";
    mm.forEach(function (d) {
      var f = obj(d.families);
      h += '<div class="stackrow"><span class="small">' + fmtDate(d.day) + '</span><div class="stack">';
      fams.forEach(function (name, i) {
        var v = f[name];
        if (isNum(v) && v > 0) h += '<span style="width:' + Math.min(100, v).toFixed(1) + "%;background:" + familyColor(name, i) + '" title="' + esc(nm("families", name) + ": " + pct(v)) + '"></span>';
      });
      h += '</div><span class="small num muted">' + fmtAuto(d.total) + "</span></div>";
    });
    return h + '<p class="small muted">' + esc(T.material_note) + "</p>";
  }

  // ------------------------------------------------------------------ como funciona
  function viewRules() {
    var R = T.rules;
    var h = "<h2>" + esc(T.rules_title) + '</h2><div class="rules">';
    h += '<section class="panel"><h3 class="pixel">' + esc(R.seasons) + "</h3><ul><li>" + R.s1_html + "</li><li>" + esc(R.s2) + "</li></ul>" +
      '<div class="f1">' + [10, 8, 6, 5, 4, 3, 2, 1].map(function (p, i) { return "<span>" + (i + 1) + "º<b>" + p + "</b></span>"; }).join("") + "</div>" +
      "<ul><li>" + R.s3_html + "</li><li>" + esc(R.s4) + "</li></ul></section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(R.fair) + "</h3><ul>" +
      [R.f1_html, R.f2_html, R.f3_html, R.f4_html, R.f5_html].filter(Boolean).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(R.pvp) + "</h3><ul>" +
      [R.p1_html, R.p2_html, R.p3_html].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(R.coll) + "</h3><ul><li>" + esc(R.c1) + "</li><li>" + esc(R.c2) + "</li></ul></section>";
    var chips = tierOrder().map(function (n) { return '<span class="chip ' + n + '">' + esc(T.tiers[n]) + "</span>"; }).join(" ");
    h += '<section class="panel"><h3 class="pixel">' + esc(R.badges) + "</h3><ul><li>" + trH(R.b1_html, { chips: chips }) + "</li><li>" + esc(R.b2) + "</li></ul></section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(R.wealth) + "</h3><ul>" +
      [T.wealth_explain, T.wealth_standing, T.wealth_privacy].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(R.privacy) + "</h3><p>" + esc(R.privacy_text) + "</p></section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(R.cats) + "</h3>";
    var cats = arr(D.categories);
    if (!cats.length) h += empty();
    else {
      h += '<div class="table-wrap"><table><thead><tr><th></th><th>' + esc(R.th_cat) + "</th><th>" + esc(R.th_what) + "</th><th>" + esc(R.th_unit) + "</th></tr></thead><tbody>";
      cats.forEach(function (c) {
        var kind = c.kind === "rate" ? R.kind_rate : c.kind === "max" ? R.kind_max : R.kind_total;
        h += "<tr><td>" + esc(c.icon || "") + "</td><td><b>" + esc(c.title || c.id) + '</b><span class="sub">' + esc(kind) + '</span></td><td class="wrap">' + esc(c.desc || "") + "</td><td>" + esc(c.unit || "") + "</td></tr>";
      });
      h += "</tbody></table></div>";
    }
    h += "</section></div>";
    return h;
  }

  // ------------------------------------------------------------------ ficha do jogador
  function viewPlayer(name) {
    var p = PL[name];
    if (!p) {
      return '<div class="panel error"><div class="big">❓</div><h2>' + esc(T.player_not_found) + "</h2><p>" + tr(T.player_not_found_text, { name: esc(name) }) +
        '</p><a href="#semana">' + esc(T.back_week) + "</a></div>";
    }
    var color = safeColor(p.color);
    var enc = encodeURIComponent(p.name);
    var h = '<a class="back" id="back-link" href="#semana">' + esc(T.back) + "</a>";
    h += '<div class="phead"><div class="avatar" style="background:' + color + '" aria-hidden="true"></div><div><h2>' + pname(p.name, { adminTag: true, full: true }) + "</h2>" +
      '<div class="muted small">' + (isNum(p.active_hours) ? tr(T.active_hours, { h: fmt(p.active_hours, 1) }) : esc(T.active_unknown)) +
      (p.first_day ? tr(T.first_seen, { date: fmtDate(p.first_day, true) }) : "") + (isNum(p.xp_level) ? tr(T.xp_level, { n: fmt(p.xp_level, 0) }) : "") + "</div>";
    // links para bestiário/coleção (com resumo quando os dados existem)
    var bp = D.bestiary ? obj(obj(D.bestiary.players)[p.name]) : null;
    var cp = D.collector ? obj(obj(D.collector.players)[p.name]) : null;
    h += '<div class="plinks"><a href="#bestiario/' + esc(enc) + '">' + esc(T.view_bestiary) + "</a>" +
      (bp && isNum(D.bestiary.total) ? ' <span class="muted small">' + fmt(isNum(bp.found) ? bp.found : 0, 0) + "/" + fmt(D.bestiary.total, 0) + "</span>" : "") +
      '<a href="#colecionador/' + esc(enc) + '">' + esc(T.view_collection) + "</a>" +
      (cp && isNum(D.collector.total) ? ' <span class="muted small">' + fmt(isNum(cp.found) ? cp.found : arr(cp.items).length, 0) + "/" + fmt(D.collector.total, 0) + "</span>" : "") +
      "</div></div></div>";

    var weeks = arr(D.weeks), cw = weeks[weeks.length - 1];
    var wst = null, ast = null;
    if (cw) arr(cw.standings).forEach(function (s) { if (s.player === p.name) wst = s; });
    arr(obj(D.alltime).standings).forEach(function (s) { if (s.player === p.name) ast = s; });
    function overall(s) { return s ? "<p>" + trH(T.overall_line_html, { rank: medal(s.rank), pts: fmt(s.points, 0), wins: fmt(s.wins, 0) }) + "</p>" : ""; }
    h += '<div class="grid two"><section class="panel"><h3 class="pixel">' + esc(T.ranks) + "</h3>";
    h += "<h4>" + esc(cw && cw.current ? T.this_week : T.latest_week) + "</h4>" + overall(wst) + rankChips(p.week_ranks);
    h += "<h4>" + esc(T.alltime) + "</h4>" + overall(ast) + rankChips(p.alltime_ranks);
    var wins = arr(D.hall_of_fame).filter(function (x) { return x.player === p.name; });
    if (wins.length) h += '<p class="small">' + tr(T.potw_times, { n: wins.length, weeks: wins.map(function (x) { return fmtDate(x.week, true); }).join(", ") }) + "</p>";
    h += "</section>";

    var t = obj(p.totals);
    h += '<section class="panel"><h3 class="pixel">' + esc(T.totals_title) + "</h3>";
    var rows = T.ptotals.filter(function (k) { return isNum(t[k[0]]); });
    if (!rows.length) h += empty();
    else {
      h += '<dl class="kv">' + rows.map(function (k) { return "<dt>" + esc(k[1]) + "</dt><dd>" + fmtAuto(t[k[0]]) + "</dd>"; }).join("") + "</dl>";
      var more = T.ptotals_more.filter(function (k) { return isNum(t[k[0]]); });
      var dim = obj(t.distance_by_dim);
      if (more.length || Object.keys(dim).length) {
        h += "<details><summary>" + esc(T.see_more) + "</summary>" +
          (more.length ? '<dl class="kv">' + more.map(function (k) { return "<dt>" + esc(k[1]) + "</dt><dd>" + fmtAuto(t[k[0]]) + "</dd>"; }).join("") + "</dl>" : "");
        if (Object.keys(dim).length) {
          h += "<h4>" + esc(T.dist_by_dim) + "</h4>" + bars(Object.keys(dim).map(function (k) { var n = cap(nm("dims", k)); return { label: esc(n), plain: n, value: dim[k], cls: k === "nether" ? "red" : k === "the_end" ? "blue" : "" }; }));
        }
        h += "</details>";
      }
    }
    h += "</section></div>";

    h += '<section class="panel"><h3 class="pixel">' + esc(T.badges_title) + "</h3>" + playerMedals(p) + "</section>";

    if (p.wealth || D.wealth) h += '<section class="panel"><h3 class="pixel">💰 ' + esc(T.wealth) + "</h3>" + playerWealth(p) + "</section>";
    h += '<div class="grid two">';
    h += '<section class="panel"><h3 class="pixel">' + esc(T.mining) + "</h3>" + miningBlock(p.mining) + "</section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(T.build) + "</h3>" + buildBlock(p.build) + "</section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(T.exposure) + "</h3>" + explosionBlock(p.explosions) + "</section>";
    h += '<section class="panel"><h3 class="pixel">' + esc(T.deaths_by) + "</h3>" +
      bars(arr(p.deaths_by).map(function (d) { var n = cap(nm(CAUSE_MAPS, d.cause)); return { label: esc(n), plain: n, value: d.n, cls: "grey" }; }), { empty: T.no_deaths, sort: true }) + "</section>";
    h += '<section class="panel"><h3 class="pixel">⚔ PvP</h3>' + pvpBlock(p) + "</section>";
    h += "</div>";
    return h;
  }
  function rankChips(ranks) {
    ranks = obj(ranks);
    var ids = arr(D.categories).map(function (c) { return c.id; }).filter(function (id) { return isNum(ranks[id]); });
    if (!ids.length) return empty(T.not_ranked_yet);
    return '<div class="rankchips">' + ids.map(function (id) {
      var c = CAT[id] || { title: id };
      return '<span class="rankchip' + (ranks[id] === 1 ? " first" : "") + '" title="' + esc(c.desc || "") + '">' + esc(c.icon || "") + " " + esc(c.title || id) + " " + medal(ranks[id]) + "</span>";
    }).join("") + "</div>";
  }
  // mineração para crianças: 1 a 5 estrelas e uma dica
  function miningBlock(m) {
    m = obj(m);
    if (!isNum(m.stars)) return '<div class="faro"><p class="empty">' + esc(T.no_mining) + "</p></div>";
    var n = Math.max(0, Math.min(5, Math.round(m.stars)));
    var stars = "";
    for (var i = 0; i < 5; i++) stars += '<span class="' + (i < n ? "on" : "off") + '">★</span>';
    return '<div class="faro"><div class="stars" role="img" aria-label="' + esc(fill(T.stars_label, { n: n })) + '" title="' + esc(fill(T.stars_label, { n: n })) + '">' + stars + "</div>" +
      (m.tip ? '<p class="tip">💡 ' + esc(m.tip) + "</p>" : "") + "</div>";
  }

  function buildBlock(b) {
    if (!b) return empty(T.no_build);
    var h = "";
    var pd = arr(b.per_day);
    if (pd.length) {
      h += "<h4>" + esc(T.net_per_day) + "</h4>" + svgColumns(pd.map(function (d) {
        return { label: fmtDate(d.day), value: d.net, title: fill(T.net_tip, { day: fmtDate(d.day, true), n: fmtAuto(d.net) }) };
      }), { label: T.net_per_day_chart });
    }
    var fam = arr(b.families);
    if (fam.length) h += "<h4>" + esc(T.top_families) + "</h4>" + bars(fam.map(function (f) { var n = cap(nm("families", f.family)); return { label: esc(n), plain: n, value: f.pct, display: pct(f.pct), cls: "gold" }; }), { max: 100 });
    return h || empty();
  }
  function explosionBlock(e) {
    if (!e) return empty(T.no_explosions);
    return '<dl class="kv"><dt>' + esc(T.ex_near) + "</dt><dd>" + fmtAuto(e.near) + "</dd><dt>" + esc(T.ex_blocks_around) + "</dt><dd>" + fmtAuto(e.blocks) + "</dd></dl>";
  }

  function pvpBlock(p) {
    var v = p.pvp;
    var rating = null;
    arr(obj(D.pvp).ratings).forEach(function (r) { if (r.player === p.name) rating = r; });
    if (!v && !rating) return empty(T.no_pvp);
    v = obj(v);
    var h = '<dl class="kv"><dt>' + esc(T.kills) + "</dt><dd>" + fmtAuto(v.kills) + "</dd><dt>" + esc(T.deaths) + "</dt><dd>" + fmtAuto(v.deaths) + "</dd></dl>";
    if (v.nemesis) h += "<p>" + tr(T.nemesis_line, { player: pname(v.nemesis) }) + (isNum(v.nemesis_kills) ? ' <span class="muted small">' + tr(T.nemesis_killed_you, { n: fmt(v.nemesis_kills, 0) }) + "</span>" : "") + "</p>";
    if (v.victim) h += "<p>" + tr(T.victim_line, { player: pname(v.victim) }) + (isNum(v.victim_kills) ? ' <span class="muted small">' + tr(T.victim_kills, { n: fmt(v.victim_kills, 0) }) + "</span>" : "") + "</p>";
    if (rating) {
      h += '<p class="small">' + trH(T.pvp_rank_line_html, { rank: isNum(rating.rank) ? medal(rating.rank) : esc(T.unranked), bt: fmt(rating.bt, 0) }) +
        ' · <a href="#pvp">' + esc(T.all_ratings) + "</a></p>";
    } else {
      arr(obj(D.pvp).too_few).forEach(function (t) { if (t.player === p.name) h += '<p class="small muted">' + tr(T.not_rated_yet, { n: fmt(t.fights, 0) }) + "</p>"; });
    }
    return h;
  }

  boot();
})();
