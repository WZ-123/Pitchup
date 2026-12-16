// Columns follow the order of locales. Keep each translation next to its source.
const i18n = (() => {
 const locales = ['zh-CN','zh-TW','en','fr','de','es','ja','ru']
 const messages = {
  language:['语言','語言','Language','Langue','Sprache','Idioma','言語','Язык'],
  auto:['跟随浏览器','跟隨瀏覽器','Use browser language','Langue du navigateur','Browsersprache','Idioma del navegador','ブラウザの言語に合わせる','Как в браузере'],
  title:['PitchUp! 摸摸乐','PitchUp! 摸摸樂','PitchUp!','PitchUp!','PitchUp!','PitchUp!','PitchUp! なでなで','PitchUp! Погладь меня'],
  mute:['关闭音效','關閉音效','Mute sounds','Couper le son','Ton aus','Silenciar','効果音をオフにする','Выключить звук'],
  unmute:['开启音效','開啟音效','Enable sounds','Activer le son','Ton an','Activar sonido','効果音をオンにする','Включить звук'],
  roster:['动物图鉴','動物圖鑑','Animals','Animaux','Tiere','Animales','動物図鑑','Животные'],
  prev:['上一个角色','上一個角色','Previous character','Personnage précédent','Vorherige Figur','Personaje anterior','前のキャラクター','Предыдущий персонаж'],
  next:['下一个角色','下一個角色','Next character','Personnage suivant','Nächste Figur','Personaje siguiente','次のキャラクター','Следующий персонаж'],
  dismiss:['关闭','關閉','Close','Fermer','Schließen','Cerrar','閉じる','Закрыть'],
  easy:['简单','簡單','Easy','Facile','Leicht','Fácil','かんたん','Легко'],
  medium:['进阶','進階','Medium','Moyen','Mittel','Medio','ふつう','Средне'],
  hard:['困难','困難','Hard','Difficile','Schwer','Difícil','むずかしい','Сложно'],
  affection:['好感度','好感度','Affection','Affection','Zuneigung','Cariño','好感度','Симпатия'],
  irritation:['不悦值','不悅值','Irritation','Agacement','Unmut','Molestia','不機嫌度','Недовольство'],
  rage:['怒气值','怒氣值','Rage','Colère','Wut','Furia','怒り','Ярость'],
  scratches:['抓伤','抓傷','Scratches','Griffures','Kratzer','Arañazos','ひっかき傷','Царапины'],
  perfect:['满分！再摸摸我？','滿分！再摸摸我？','Perfect! More pets?','Bravo ! Encore ?','Perfekt! Noch mal?','¡Perfecto! ¿Otra vez?','満点！もっとなでてくれる？','Высший балл! Ещё погладишь?'],
  retry:['再试一次','再試一次','Try again','Réessayer','Erneut versuchen','Reintentar','もう一度挑戦','Ещё раз'],
  intro:['等它叫完再摸！','等牠叫完再摸！','Wait until I’m quiet!','Attends la fin du miaulement !','Warte, bis ich still bin!','¡Espera a que deje de maullar!','鳴きやむまで待ってね！','Подожди, пока я замолчу!'],
  growl:['呜呜…别碰我！','嗚嗚…別碰我！','Grr… Don’t touch me!','Grr… Ne me touche pas !','Grr… Finger weg!','Grr… ¡No me toques!','ウーッ…触らないで！','Р-р-р… Не трогай меня!'],
  hiss:['哈！','哈！','Hiss!','Pschhh !','Fauch!','¡Fsss!','シャーッ！','Ш-ш-ш!'],
  start:['开始挑战','開始挑戰','Start','Commencer','Starten','Empezar','チャレンジ開始','Начать'],
  resume:['继续挑战','繼續挑戰','Resume','Continuer','Weiter','Continuar','続ける','Продолжить'],
  advance:['挑战下一关','挑戰下一關','Next level','Niveau suivant','Nächstes Level','Siguiente nivel','次のステージへ','Дальше'],
  results:['查看成绩','查看成績','View results','Voir les résultats','Ergebnisse ansehen','Ver resultados','結果を見る','К результатам'],
  summary:['挑战成绩','挑戰成績','Results','Résultats','Ergebnisse','Resultados','チャレンジ結果','Результаты'],
  pitch:['暂停挑战，当前音高','暫停挑戰，目前音高','Pause, current pitch','Pause, note actuelle','Pause, aktueller Ton','Pausar, nota actual','一時停止、現在の音の高さ','Пауза, текущая нота'],
  paused:['暂停挑战','暫停挑戰','Paused','En pause','Pause','En pausa','一時停止','Пауза'],
  reset:['重新开始本关','重新開始本關','Restart level','Recommencer le niveau','Level neu starten','Reiniciar nivel','最初からやり直す','Начать уровень заново'],
  completed:['本关已完成','本關已完成','Level complete','Niveau terminé','Level geschafft','Nivel completado','ステージクリア','Уровень пройден'],
  warning:['好感度已满。重新挑战会清空本关的分数。','好感度已滿。重新挑戰會清空本關的分數。','Affection is full. Playing again resets your score for this level.','Affection au maximum. Rejouer remettra le score de ce niveau à zéro.','Volle Zuneigung! Wenn du noch mal spielst, wird deine Punktzahl für dieses Level zurückgesetzt.','El cariño está al máximo. Si vuelves a jugar, perderás los puntos de este nivel.','好感度は満タンです。もう一度遊ぶと、このステージのスコアがリセットされます。','Симпатия на максимуме. Если сыграть ещё раз, очки за этот уровень сбросятся.'],
  replay:['再玩一次','再玩一次','Play again','Rejouer','Noch mal spielen','Volver a jugar','もう一度遊ぶ','Сыграть ещё'],
  keep:['保留成绩','保留成績','Keep score','Garder le score','Punkte behalten','Conservar puntos','スコアを残す','Оставить результат'],

  dog:['小狗','小狗','Puppy','Chiot','Welpe','Cachorro','子犬','Щенок'],
  dogTip:['随意滑动，摸摸我！','隨意滑動，摸摸我！','Swipe anywhere to pet me!','Caresse-moi où tu veux !','Streichle mich überall!','¡Acaríciame donde quieras!','好きなところをなでてね！','Гладь меня где угодно!'],
  kitten:['小花猫','小花貓','Kitten','Chaton','Kätzchen','Gatito','子猫','Котёнок'],
  kittenTip:['摸摸头、背和尾巴！','摸摸頭、背和尾巴！','Pet my head, back or tail!','Tête, dos ou queue !','Kopf, Rücken oder Schwanz!','¡Cabeza, lomo o cola!','頭や背中、しっぽをなでてね！','Погладь голову, спинку или хвост!'],
  raven:['渡鸦','渡鴉','Raven','Corbeau','Rabe','Cuervo','ワタリガラス','Ворон'],
  ravenTip:['摸摸我的翅膀！','摸摸我的翅膀！','Pet my wings!','Caresse mes ailes !','Streichle meine Flügel!','¡Acaríciame las alas!','翼をなでてね！','Погладь мои крылья!'],
  turtle:['小乌龟','小烏龜','Turtle','Tortue','Schildkröte','Tortuga','子ガメ','Черепашка'],
  turtleTip:['摸摸头和脖子！','摸摸頭和脖子！','Pet my head or neck!','Caresse ma tête ou mon cou !','Streichle Kopf oder Hals!','¡Acaríciame la cabeza o el cuello!','頭や首をなでてね！','Погладь голову или шею!'],
  eel:['花园鳗','花園鰻','Garden eel','Hétérocongre','Röhrenaal','Anguila jardín','チンアナゴ','Садовый угорь'],
  eelTip:['摸全身，一秒内松手！','摸全身，一秒內放手！','Pet anywhere. Let go within 1 s!','Partout ! Relâche avant 1 s !','Überall! Nach max. 1 s loslassen!','¡Donde quieras! Suelta antes de 1 s.','どこでもOK！1秒以内に離してね！','Гладь где угодно, отпусти за 1 с!'],
  mouse:['小老鼠','小老鼠','Mouse','Souris','Maus','Ratón','ネズミ','Мышка'],
  mouseTip:['摸摸头和耳朵！','摸摸頭和耳朵！','Pet my head or ears!','Caresse ma tête ou mes oreilles !','Streichle Kopf oder Ohren!','¡Acaríciame la cabeza o las orejas!','頭や耳をなでてね！','Погладь голову или ушки!'],
  tiger:['小老虎','小老虎','Tiger','Tigre','Tiger','Tigre','子トラ','Тигрёнок'],
  tigerTip:['摸摸头和身体！','摸摸頭和身體！','Pet my head or body!','Caresse ma tête ou mon corps !','Streichle Kopf oder Körper!','¡Acaríciame la cabeza o el cuerpo!','頭や体をなでてね！','Погладь голову или туловище!'],
  rajang:['金狮子','金獅子','Rajang','Rajang','Rajang','Rajang','ラージャン','Раджанг'],
  rajangTip:['摸摸胸口和上臂！','摸摸胸口和上臂！','Pet my chest or upper arms!','Caresse mon torse ou le haut de mes bras !','Streichle Brust oder Oberarme!','¡Acaricia el pecho o la parte alta de los brazos!','胸や二の腕をなでてね！','Гладь грудь или лапы выше локтя!'],
  wu:['老吴','老吳','Wu','Wu','Wu','Wu','ウー','У'],
  wuTip:['吧唧时轻摸头或尾巴根！','咀嚼時輕摸頭或尾巴根！','While I chew, pet my head or tail base!','Quand je mâche, caresse ma tête ou la base de ma queue !','Beim Kauen Kopf oder Schwanzansatz streicheln!','Mientras mastico, acaricia mi cabeza o la base de la cola.','モグモグ中に頭かしっぽの付け根をそっとなでてね！','Пока я жую, нежно гладь голову или у основания хвоста!'],
  boss:['奶娃','奶娃','Naiwa','Naiwa','Naiwa','Naiwa','ナイワ','Найва'],
  bossTip:['揉揉肚子，逗我笑！','揉揉肚子，逗我笑！','Rub my belly to make me laugh!','Chatouille-moi le ventre !','Kitzle mich am Bauch!','¡Hazme cosquillas en la barriga!','おなかをくすぐって笑わせてね！','Пощекочи мне животик!']
 }
 for(const [key,row] of Object.entries(messages)){
   if(row.length!==locales.length||row.some(value=>!value))throw Error('Incomplete translation: '+key)
 }
 const storageKey='pitchup.language'
 let preference='auto'
 try{
   const saved=localStorage.getItem(storageKey)
   if(locales.includes(saved))preference=saved
 }catch{}
 function detect(){
   for(const tag of navigator.languages?.length?navigator.languages:[navigator.language]){
     const [base,...parts]=tag.toLowerCase().split('-')
     if(base==='zh'){
       const traditional=parts.includes('hant')||(!parts.includes('hans')&&parts.some(p=>['tw','hk','mo'].includes(p)))
       return traditional?'zh-TW':'zh-CN'
     }
     if(locales.includes(base))return base
   }
   return 'zh-CN'
 }
 let column
 function resolve(){
   const locale=preference==='auto'?detect():preference
   column=locales.indexOf(locale)
   document.documentElement.lang=locale
 }
 resolve()
 return {
   t:key=>messages[key][column],
   get preference(){return preference},
   options:()=>[['auto',messages.auto[column]],...locales.map((code,i)=>[code,['简体中文','繁體中文','English','Français','Deutsch','Español','日本語','Русский'][i]])],
   choose(code){
     preference=code
     try{localStorage.setItem(storageKey,code)}catch{}
     resolve()
   },
   resolve
 }
})()
