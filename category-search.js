
(() => {
  'use strict';
  const config={
    entry:{title:'Jobb utan erfarenhet',all:'Jobb utan erfarenhet',word:'utan erfarenhet'},
    night:{title:'Nattjobb',all:'Nattjobb i Sverige',word:'natt'},
    parttime:{title:'Deltidsjobb',all:'Deltidsjobb i Sverige',word:'deltid'}
  }[document.body.dataset.category];
  if(!config)return;
  const el=id=>document.getElementById(id);
  const title=el('area-heading'),list=el('list'),more=el('more'),status=el('status'),source=el('category-source');
  const normal=value=>String(value||'').trim().normalize('NFC').toLocaleLowerCase('sv-SE');
  const placeKey=value=>normal(value).normalize('NFD').replace(/\p{M}/gu,'');
  const municipalities=new Map([["Ale","1440","17Ug_Btv_mBr"],["Alingsås","1489","UQ75_1eU_jaC"],["Alvesta","0764","MMph_wmN_esc"],["Aneby","0604","y9HE_XD7_WaD"],["Arboga","1984","Jkyb_5MQ_7pB"],["Arjeplog","2506","vkQW_GB6_MNk"],["Arvidsjaur","2505","A5WX_XVo_Zt6"],["Arvika","1784","yGue_F32_wev"],["Askersund","1882","dbF7_Ecz_CWF"],["Avesta","2084","Szbq_2fg_ydQ"],["Bengtsfors","1460","hejM_Jct_XJk"],["Berg","2326","gRNJ_hVW_Gpg"],["Bjurholm","2403","vQkf_tw2_CmR"],["Bjuv","1260","waQp_FjW_qhF"],["Boden","2582","y4NQ_tnB_eVd"],["Bollebygd","1443","ypAQ_vTD_KLU"],["Bollnäs","2183","KxjG_ig5_exF"],["Borgholm","0885","LY9i_qNL_kXf"],["Borlänge","2081","cpya_jJg_pGp"],["Borås","1490","TpRZ_bFL_jhL"],["Botkyrka","0127","CCVZ_JA7_d3y"],["Boxholm","0560","e5LB_m9V_TnT"],["Bromölla","1272","WMNK_PXa_Khm"],["Bräcke","2305","eNSc_Nj1_CDP"],["Burlöv","1231","64g5_Lio_aMU"],["Båstad","1278","i8vK_odq_6ar"],["Dals-Ed","1438","NMc9_oEm_yxy"],["Danderyd","0162","E4CV_a5E_ucX"],["Degerfors","1862","pvzC_muj_rcq"],["Dorotea","2425","tSkf_Tbn_rHk"],["Eda","1730","N5HQ_hfp_7Rm"],["Ekerö","0125","magF_Gon_YL2"],["Eksjö","0686","VacK_WF6_XVg"],["Emmaboda","0862","1koj_6Bg_8K6"],["Enköping","0381","HGwg_unG_TsG"],["Eskilstuna","0484","kMxr_NiX_YrU"],["Eslöv","1285","gfCw_egj_1M4"],["Essunga","1445","ZzEA_2Fg_Pt2"],["Fagersta","1982","7D9G_yrX_AGJ"],["Falkenberg","1382","qaJg_wMR_C8T"],["Falköping","1499","ZySF_gif_zE4"],["Falun","2080","N1wJ_Cuu_7Cs"],["Filipstad","1782","UXir_vKD_FuW"],["Finspång","0562","dMFe_J6W_iJv"],["Flen","0482","P8yp_WT9_Bks"],["Forshaga","1763","xnEt_JN3_GkA"],["Färgelanda","1439","kCHb_icw_W5E"],["Gagnef","2026","Nn7p_W3Z_y68"],["Gislaved","0662","cNQx_Yqi_83Q"],["Gnesta","0461","os8Y_RUo_U3u"],["Gnosjö","0617","91VR_Hxi_GN4"],["Gotland","0980","Ft9P_E8F_VLJ"],["Grums","1764","PSNt_P95_x6q"],["Grästorp","1444","ZNZy_Hh5_gSW"],["Gullspång","1447","roiB_uVV_4Cj"],["Gällivare","2523","6R2u_zkb_uoS"],["Gävle","2180","qk8Y_2b6_82D"],["Göteborg","1480","PVZL_BQT_XtL"],["Götene","1471","txzq_PQY_FGi"],["Habo","0643","9zQB_3vU_BQA"],["Hagfors","1783","qk9a_g5U_sAH"],["Hallsberg","1861","Ak9V_rby_yYS"],["Hallstahammar","1961","oXYf_HmD_ddE"],["Halmstad","1380","kUQB_KdK_kAh"],["Hammarö","1761","x5qW_BXr_aut"],["Haninge","0136","Q7gp_9dT_k2F"],["Haparanda","2583","tfRE_hXa_eq7"],["Heby","0331","sD2e_1Tr_4WZ"],["Hedemora","2083","DE9u_V4K_Z1S"],["Helsingborg","1283","qj3q_oXH_MGR"],["Herrljunga","1466","J116_VFs_cg6"],["Hjo","1497","YbFS_34r_K2v"],["Hofors","2104","yuNd_3bg_ttc"],["Huddinge","0126","g1Gc_aXK_EKu"],["Hudiksvall","2184","Utks_mwF_axY"],["Hultsfred","0860","AEQD_1RT_vM9"],["Hylte","1315","3XMe_nGt_RcU"],["Håbo","0305","Bbs5_JUs_Qh5"],["Hällefors","1863","sCbY_r36_xhs"],["Härjedalen","2361","j35Q_VKL_NiM"],["Härnösand","2280","uYRx_AdM_r4A"],["Härryda","1401","dzWW_R3G_6Eh"],["Hässleholm","1293","bP5q_53x_aqJ"],["Höganäs","1284","8QQ6_e95_a1d"],["Högsby","0821","WPDh_pMr_RLZ"],["Hörby","1266","autr_KMa_cfp"],["Höör","1267","N29z_AqQ_Ppc"],["Jokkmokk","2510","mp6j_2b6_1bz"],["Järfälla","0123","qm5H_jsD_fUF"],["Jönköping","0680","KURg_KJF_Lwc"],["Kalix","2514","cUyN_C9V_HLU"],["Kalmar","0880","Pnmg_SgP_uHQ"],["Karlsborg","1446","e413_94L_hdh"],["Karlshamn","1082","HtGW_WgR_dpE"],["Karlskoga","1883","wgJm_upX_z5W"],["Karlskrona","1080","YSt4_bAa_ccs"],["Karlstad","1780","hRDj_PoV_sFU"],["Katrineholm","0483","snx9_qVD_Dr1"],["Kil","1715","ocMw_Rz5_B1L"],["Kinda","0513","U4XJ_hYF_FBA"],["Kiruna","2584","biN6_UiL_Qob"],["Klippan","1276","JARU_FAY_hTS"],["Knivsta","0330","KALq_sG6_VrW"],["Kramfors","2282","yR8g_7Jz_HBZ"],["Kristianstad","1290","vrvW_sr8_1en"],["Kristinehamn","1781","SVQS_uwJ_m2B"],["Krokom","2309","yurW_aLE_4ga"],["Kumla","1881","viCA_36P_pQp"],["Kungsbacka","1384","3JKV_KSK_x6z"],["Kungsör","1960","Fac5_h7a_UoM"],["Kungälv","1482","ZkZf_HbK_Mcr"],["Kävlinge","1261","5ohg_WJU_Ktn"],["Köping","1983","4Taz_AuG_tSm"],["Laholm","1381","c1iL_rqh_Zja"],["Landskrona","1282","Yt5s_Vf9_rds"],["Laxå","1860","oYEQ_m8Q_unY"],["Lekeberg","1814","yaHU_E7z_YnE"],["Leksand","2029","7Zsu_ant_gcn"],["Lerum","1441","yHV7_2Y6_zQx"],["Lessebo","0761","nXZy_1Jd_D8X"],["Lidingö","0186","FBbF_mda_TYD"],["Lidköping","1494","FN1Y_asc_D8y"],["Lilla Edet","1462","YQcE_SNB_Tv3"],["Lindesberg","1885","JQE9_189_Ska"],["Linköping","0580","bm2x_1mr_Qhx"],["Ljungby","0781","GzKo_S48_QCm"],["Ljusdal","2161","63iQ_V6F_REB"],["Ljusnarsberg","1864","eF2n_714_hSU"],["Lomma","1262","naG4_AUS_z2v"],["Ludvika","2085","Ny2b_2bo_7EL"],["Luleå","2580","CXbY_gui_14v"],["Lund","1281","muSY_tsR_vDZ"],["Lycksele","2481","7rpN_naz_3Uz"],["Lysekil","1484","z2cX_rjC_zFo"],["Malmö","1280","oYPt_yRA_Smm"],["Malung-Sälen","2023","FPCd_poj_3tq"],["Malå","2418","7sHJ_YCE_5Zv"],["Mariestad","1493","Lzpu_thX_Wpa"],["Mark","1463","7HAb_9or_eFM"],["Markaryd","0767","ZhVf_yL5_Q5g"],["Mellerud","1461","tt1B_7rH_vhG"],["Mjölby","0586","stqv_JGB_x8A"],["Mora","2062","UGcC_kYx_fTs"],["Motala","0583","E1MC_1uG_phm"],["Mullsjö","0642","smXg_BXp_jTW"],["Munkedal","1430","96Dh_3sQ_RFb"],["Munkfors","1762","x73h_7rW_mXN"],["Mölndal","1481","mc45_ki9_Bv3"],["Mönsterås","0861","8eEp_iz4_cNN"],["Mörbylånga","0840","Muim_EAi_EFp"],["Nacka","0182","aYA7_PpG_BqP"],["Nora","1884","WFXN_hsU_gmx"],["Norberg","1962","jbVe_Cps_vtd"],["Nordanstig","2132","fFeF_RCz_Tm5"],["Nordmaling","2401","wMab_4Zs_wpM"],["Norrköping","0581","SYty_Yho_JAF"],["Norrtälje","0188","btgf_fS7_sKG"],["Norsjö","2417","XmpG_vPQ_K7T"],["Nybro","0881","xk68_bJa_6Fh"],["Nykvarn","0140","mBKv_q3B_SK8"],["Nyköping","0480","KzvD_ePV_DKQ"],["Nynäshamn","0192","37UU_T7x_oxG"],["Nässjö","0682","KfXT_ySA_do2"],["Ockelbo","2101","GEvW_wKy_A9H"],["Olofström","1060","1gEC_kvM_TXK"],["Orsa","2034","CRyF_5Jg_4ht"],["Orust","1421","tmAp_ykH_N6k"],["Osby","1273","najS_Lvy_mDD"],["Oskarshamn","0882","tUP8_hRE_NcF"],["Ovanåker","2121","JPSe_mUQ_NDs"],["Oxelösund","0481","72XK_mUU_CAH"],["Pajala","2521","dHMF_72G_4NM"],["Partille","1402","CCiR_sXa_BVW"],["Perstorp","1275","BN7r_iPV_F9p"],["Piteå","2581","umej_bP2_PpK"],["Ragunda","2303","Voto_egJ_FZP"],["Robertsfors","2409","p8Mv_377_bxp"],["Ronneby","1081","vH8x_gVz_z7R"],["Rättvik","2031","Jy3D_2ux_dg8"],["Sala","1981","dAen_yTK_tqz"],["Salem","0128","4KBw_CPU_VQv"],["Sandviken","2181","BbdN_xLB_k6s"],["Sigtuna","0191","8ryy_X54_xJj"],["Simrishamn","1291","dLxo_EpC_oPe"],["Sjöbo","1265","P3Cs_1ZP_9XB"],["Skara","1495","k1SK_gxg_dW4"],["Skellefteå","2482","kicB_LgH_2Dk"],["Skinnskatteberg","1904","Nufj_vmt_VrH"],["Skurup","1264","oezL_78x_r89"],["Skövde","1496","fqAy_4ji_Lz2"],["Smedjebacken","2061","5zZX_8FH_Sbq"],["Sollefteå","2283","v5y4_YPe_TMZ"],["Sollentuna","0163","Z5Cq_SgB_dsB"],["Solna","0184","zHxw_uJZ_NJ8"],["Sorsele","2422","VM7L_yJK_Doo"],["Sotenäs","1427","aKkp_sEX_cVM"],["Staffanstorp","1230","vBrj_bov_KEX"],["Stenungsund","1415","wHrG_FBH_hoD"],["Stockholm","0180","AvNB_uwa_6n6"],["Storfors","1760","mPt5_3QD_LTM"],["Storuman","2421","gQgT_BAk_fMu"],["Strängnäs","0486","shnD_RiE_RKL"],["Strömstad","1486","PAxT_FLT_3Kq"],["Strömsund","2313","ppjq_Eci_Wz9"],["Sundbyberg","0183","UTJZ_zHH_mJm"],["Sundsvall","2281","dJbx_FWY_tK6"],["Sunne","1766","oqNH_cnJ_Tdi"],["Surahammar","1907","jfD3_Hdg_UhT"],["Svalöv","1214","2r6J_g2w_qp5"],["Svedala","1263","n6r4_fjK_kRr"],["Svenljunga","1465","rZWC_pXf_ySZ"],["Säffle","1785","wmxQ_Guc_dsy"],["Säter","2082","c3Zx_jBf_CqF"],["Sävsjö","0684","L1cX_MjM_y8W"],["Söderhamn","2182","JauG_nz5_7mu"],["Söderköping","0582","Pcv9_yYh_Uw8"],["Södertälje","0181","g6hK_M1o_hiU"],["Sölvesborg","1083","EVPy_phD_8Vf"],["Tanum","1435","qffn_qY4_DLk"],["Tibro","1472","aLFZ_NHw_atB"],["Tidaholm","1498","Zsf5_vpP_Bs4"],["Tierp","0360","K8A2_JBa_e6e"],["Timrå","2262","oJ8D_rq6_kjt"],["Tingsryd","0763","qz8Q_kDz_N2Y"],["Tjörn","1419","TbL3_HmF_gnx"],["Tomelilla","1270","UMev_wGs_9bg"],["Torsby","1737","hQdb_zn9_Sok"],["Torsås","0834","wYFb_q7w_Nnh"],["Tranemo","1452","SEje_LdC_9qN"],["Tranås","0687","Namm_SpC_RPG"],["Trelleborg","1287","STvk_dra_M1X"],["Trollhättan","1488","CSy8_41F_YvX"],["Trosa","0488","rjzu_nQn_mCK"],["Tyresö","0138","sTPc_k2B_SqV"],["Täby","0160","onpA_B5a_zfv"],["Töreboda","1473","a15F_gAH_pn6"],["Uddevalla","1485","xQc2_SzA_rHK"],["Ulricehamn","1491","an4a_8t2_Zpd"],["Umeå","2480","QiGt_BLu_amP"],["Upplands Väsby","0114","XWKY_c49_5nv"],["Upplands-Bro","0139","w6yq_CGR_Fiv"],["Uppsala","0380","otaF_bQY_4ZD"],["Uppvidinge","0760","78cu_S5T_Pgp"],["Vadstena","0584","VcCU_Y86_eKU"],["Vaggeryd","0665","zFup_umX_LVv"],["Valdemarsvik","0563","Sb3D_iGB_aXu"],["Vallentuna","0115","K4az_Bm6_hRV"],["Vansbro","2021","4eS9_HX1_M7V"],["Vara","1470","fbHM_yhA_BqS"],["Varberg","1383","AkUx_yAq_kGr"],["Vaxholm","0187","9aAJ_j6L_DST"],["Vellinge","1233","Tcog_5sH_b46"],["Vetlanda","0685","xJqx_SLC_415"],["Vilhelmina","2462","tUnW_mFo_Hvi"],["Vimmerby","0884","a7hJ_zwv_2FR"],["Vindeln","2404","izT6_zWu_tta"],["Vingåker","0428","rut9_f5W_kTX"],["Vårgårda","1442","NfFx_5jj_ogg"],["Vänersborg","1487","THif_q6H_MjG"],["Vännäs","2460","utQc_6xq_Dfm"],["Värmdö","0120","15nx_Vut_GrH"],["Värnamo","0683","6bS8_fzf_xpW"],["Västervik","0883","t7H4_S2P_3Fw"],["Västerås","1980","8deT_FRF_2SP"],["Växjö","0780","mmot_H3A_auW"],["Ydre","0512","vRRz_nLT_vYv"],["Ystad","1286","hdYk_hnP_uju"],["Åmål","1492","M1UC_Cnf_r7g"],["Ånge","2260","swVa_cyS_EMN"],["Åre","2321","D7ax_CXP_6r1"],["Årjäng","1765","ymBu_aFc_QJA"],["Åsele","2463","xLdL_tMA_JJv"],["Åstorp","1277","tEv6_ktG_QQb"],["Åtvidaberg","0561","bFWo_FRJ_x2T"],["Älmhult","0765","EK6X_wZq_CQ8"],["Älvdalen","2039","cZtt_qGo_oBr"],["Älvkarleby","0319","cbyw_9aK_Cni"],["Älvsbyn","2560","14WF_zh1_W3y"],["Ängelholm","1292","pCuv_P5A_9oh"],["Öckerö","1407","Zjiv_rhk_oJK"],["Ödeshög","0509","Fu8g_29u_3xF"],["Örebro","1880","kuMn_feU_hXx"],["Örkelljunga","1257","nBTS_Nge_dVH"],["Örnsköldsvik","2284","zBmE_n6s_MnQ"],["Östersund","2380","Vt7P_856_WZS"],["Österåker","0117","8gKt_ZsV_PGj"],["Östhammar","0382","VE3L_3Ei_XbG"],["Östra Göinge","1256","LTt7_CGG_RUf"],["Överkalix","2513","n5Sq_xxo_QWL"],["Övertorneå","2518","ehMP_onv_Chk"]].map(([name,scb,taxonomy])=>[placeKey(name),{name,scb,taxonomy}]));
  for(const {name} of municipalities.values())el('place-options').append(new Option(name,name));
  const evidence={
    entry:/(?:\butan (?:tidigare )?erfarenhet\b|\butan krav på (?:tidigare )?erfarenhet\b|\bingen (?:tidigare )?erfarenhet (?:krävs|behövs)\b|\berfarenhet (?:krävs|behövs) inte\b|\berfarenhet är (?:inte ett|inget) krav\b)/u,
    night:/\b(?:natt|nattarbete|nattjobb|nattskift|nattjänst|nattpass|nattpersonal|nattjänstgöring)(?:en|et|s|er|etider)?\b/u,
    parttime:/\b(?:deltid|deltidsjobb|deltidstjänst|deltidsarbete)(?:en|et|s|er)?\b/u
  }[document.body.dataset.category];
  const contrary=/(?:\bvi anställer inte (?:personer )?utan erfarenhet\b|\bdu (?:kan|får) inte (?:söka|jobba) utan erfarenhet\b)/u;
  const endpoints=['https://jobsearch.api.jobtechdev.se/search','https://links.api.jobtechdev.se/joblinks'];
  const country=['199','i46j_HmG_v64'],limit=24;
  let run,activeQuery,provider=0,offset=0,seen=new Set();
  function normalizeHit(hit,index,{place,term}){
    if(hit.application_deadline&&Date.parse(hit.application_deadline)<Date.now())return null;
    const addresses=index===0?[hit.workplace_address].filter(Boolean):hit.workplace_addresses||[];
    const address=place?addresses.find(a=>normal(a.municipality)===normal(place.name)):addresses.find(a=>normal(a.country)==='sverige'||a.country_concept_id===country[1])||addresses[0];
    if(place&&!address)return null;
    const text=normal([hit.headline,hit.brief,hit.description?.text].filter(Boolean).join(' '));
    if(index===1 || config.word==='utan erfarenhet'){
      if(!evidence.test(text)||(config.word==='utan erfarenhet'&&contrary.test(text)))return null;
    }
    if(index===1&&term&&normal(term).split(/[\s,./-]+/u).filter(Boolean).some(word=>!text.includes(word)))return null;
    const candidate=index===0
      ? /^\d+$/.test(String(hit.id)) && 'https://arbetsformedlingen.se/platsbanken/annonser/'+hit.id
      : hit.source_links?.find(l=>typeof l?.url==='string'&&l.url.startsWith('https://'))?.url;
    if(!candidate||!hit.headline)return null;
    let url;try{url=new URL(candidate)}catch{return null;}
    url.hash='';for(const key of [...url.searchParams.keys()])if(/^utm_/i.test(key))url.searchParams.delete(key);
    return {href:url.href,headline:hit.headline,employer:hit.employer?.name,municipality:address?.municipality,deadline:hit.application_deadline,source:index===1?'JobAd Links':'Platsbanken'};
  }
  async function get(index,query,pageOffset,signal){
    const params=new URLSearchParams({limit:String(limit),offset:String(pageOffset),q:[config.word,query.term].filter(Boolean).join(' ')});
    if(query.place)params.set('municipality',index===0?query.place.scb:query.place.taxonomy);else params.set('country',country[index]);
    const r=await fetch(endpoints[index]+'?'+params,{signal:AbortSignal.any([signal,AbortSignal.timeout(index===0?9000:8000)])});
    if(!r.ok)throw Error('HTTP '+r.status);
    const data=await r.json();if(!Array.isArray(data.hits))throw Error('Ogiltigt svar från jobbkällan');return data;
  }
  function show(hit){
    if(seen.has(hit.href))return;seen.add(hit.href);
    const row=document.createElement('article'),a=document.createElement('a'),by=document.createElement('small');
    a.href=hit.href;a.textContent=hit.headline;
    by.textContent=[hit.employer,hit.municipality,hit.deadline?'Sök senast '+hit.deadline.slice(0,10):'',hit.source].filter(Boolean).join(' · ');
    row.append(a,by);list.append(row);
  }
  async function find(next=false){
    if(!next){
      const raw=placeKey(el('area').value),place=municipalities.get(raw);
      if(raw&&raw!=='hela sverige'&&!place){status.textContent='Välj en kommun från förslagen eller låt platsfältet vara tomt.';el('area').focus();return;}
      activeQuery={place,term:el('term').value.trim()};provider=0;offset=0;seen=new Set();list.replaceChildren();
      title.textContent=place?config.title+' i '+place.name:config.all;
      source.textContent='Först söker vi i Platsbanken. Läs annonsen för att kontrollera villkoren.';
    }
    run?.abort();run=new AbortController();const signal=run.signal,query=activeQuery;
    more.hidden=true;status.textContent='Hämtar annonser…';
    try{
      let current=provider,currentOffset=offset,data;
      try{data=await get(current,query,currentOffset,signal);}
      catch(error){
        if(signal.aborted||current!==0)throw error;
        current=1;currentOffset=0;source.textContent='Det gick inte att hämta från Platsbanken. Hämtar länkar från JobAd Links.';
        status.textContent='Provar JobAd Links…';
        data=await get(current,query,currentOffset,signal);
      }
      if(signal.aborted)return;
      provider=current;offset=currentOffset+data.hits.length;
      for(const row of data.hits){const hit=normalizeHit(row,current,query);if(hit)show(hit);}
      source.textContent=current===0?'Källa: Platsbanken. Läs annonsen för att kontrollera villkoren.':'Det gick inte att hämta från Platsbanken. Källa: JobAd Links. Läs originalannonsen för att kontrollera villkoren.';
      const hasMore=data.hits.length>=limit&&offset<(data.total?.value??Infinity);
      more.hidden=!hasMore;
      status.textContent=seen.size
        ?'Visar '+seen.size+' annonslänkar'+(query.place?' i '+query.place.name:'')+'.'
        :hasMore?'Inga träffar med tydlig matchning i den här omgången. Prova Visa fler jobb.':'Inga annonser med tydlig matchning. Prova ett annat sökord eller område.';
    }catch{
      if(!signal.aborted){status.textContent='Jobbkällorna svarade inte just nu. Tryck på Sök jobb för att försöka igen.';source.textContent='Ingen ny annonslista kunde hämtas.';}
    }
  }
  el('form').onsubmit=e=>{e.preventDefault();find()};
  more.onclick=()=>find(true);
  document.querySelectorAll('header button[type=button]').forEach(button=>button.onclick=()=>{
    if(municipalities.has(placeKey(button.textContent)))el('area').value=button.textContent;
    else el('term').value=button.textContent;
    find();
  });
  find();
})();
