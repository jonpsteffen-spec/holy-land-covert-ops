(async()=>{try{if(!window.claude||!claude.use)return;[fbDb,fbUser]=await Promise.all([claude.use('db'),claude.use('user')]);fbLoad()}catch(x){}})();

tuneUI();size();newGame();hqNew();view('hq');musMood('title');musUI();requestAnimationFrame(draw);
window.__hl={get M(){return M},MISSIONS,SETS,POOLS,buildMission,genMap,interact,newGame,turn,iso,tileOf,get hover(){return hover},get G(){return G},hqGo:()=>hqGo(),get S(){return S},act,moveTo,confirm,endPlayerTurn,chance,throwNade,sees,cover,reach,los,T,SIDES,CLASSES,SPRITE_META,healTarget,randOp:()=>randOp(),portrait,newOp,PORTRAITS,setTerrain,maskAt,joinPiece,pieceAt,TER_STATS,TERRAIN_META,get cam(){return cam},mus,musMood,musSting,musScene,MUSIC};
