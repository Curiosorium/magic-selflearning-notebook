import React, { useEffect, useMemo, useState } from "react";
import "./workbench.css";
type Lesson = { day: number; title: string; focus: string; task: string };
type Phase = { id: string; title: string; range: string; goal: string; lessons: Lesson[] };
const phases: Phase[] = [
{ id:"input",title:"输入系统与日文键盘",range:"01–08",goal:"建立日语 IME 输入能力，掌握罗马字到假名的转换、候选词选择与日文标点。",lessons:[
{day:1,title:"配置日语输入法并完成第一段输入",focus:"macOS Japanese – Romaji IME、输入模式切换、候选确认",task:"こんにちは"},
{day:2,title:"罗马字输入规则与常见歧义",focus:"shi/si、chi/ti、tsu/tu、fu/hu 等输入映射",task:"ありがとう"},
{day:3,title:"平假名输入与转换边界",focus:"连续输入、空格转换、Enter 确认、Esc 取消",task:"きょうはいいてんきです"},
{day:4,title:"浊音、半浊音与小假名",focus:"が・ぱ・きゃ・しゅ・ちょ 的输入",task:"がっこうへいきます"},
{day:5,title:"促音、长音与拨音",focus:"っ、ー、ん 的输入规则与节拍",task:"きっぷをかいました"},
{day:6,title:"片假名与外来语输入",focus:"片假名模式、转换候选、长音符号",task:"コンピューター"},
{day:7,title:"日文标点与全角半角",focus:"、。！？「」・数字与英数切换",task:"「すみません、駅はどこですか。」"},
{day:8,title:"输入综合测验",focus:"不看罗马字提示，完成假名、片假名与标点混合输入",task:"きょうはカフェでコーヒーをのみます。"}]},
{ id:"hiragana",title:"平假名系统",range:"09–16",goal:"从字形识别转向可快速输入、听辨和词中识别。",lessons:[
{day:9,title:"清音五十音：行与段",focus:"あ行至な行；输入、识读与键位回忆",task:"あいうえお"},
{day:10,title:"清音五十音：后半部分",focus:"は行至わ行；を与助词读音",task:"はひふへほ"},
{day:11,title:"浊音与半浊音",focus:"か/が、は/ば/ぱ 的音形对立",task:"かばんとえんぴつ"},
{day:12,title:"拗音与小假名",focus:"ゃゅょ 与きゃ、しゅ、ちょ等组合",task:"しゃしんをとります"},
{day:13,title:"促音与长音的节拍",focus:"拍（mora）概念、っ与长音对词义的影响",task:"きってを三まいください"},
{day:14,title:"拨音与连续音节",focus:"ん在不同辅音前的发音变化",task:"しんぶんをよみます"},
{day:15,title:"词语中的假名识别",focus:"不按五十音顺序识读高频词",task:"ともだちとでんしゃにのります"},
{day:16,title:"平假名速度与准确率测试",focus:"限时输入、错字分类与间隔复习",task:"まいにちにほんごをべんきょうします"}]},
{ id:"katakana",title:"片假名与外来语",range:"17–24",goal:"掌握片假名形态、外来语音译规律和长音表达。",lessons:[
{day:17,title:"片假名五十音",focus:"平假名—片假名双向映射",task:"アイウエオ"},
{day:18,title:"片假名浊音与拗音",focus:"ガ行、ザ行、キャ/シュ/チョ",task:"ニュースをチェックします"},
{day:19,title:"外来语的音译规律",focus:"英语音节映射与日语音系限制",task:"インターネット"},
{day:20,title:"长音、促音与特殊组合",focus:"ティ、ファ、ヴ、ッ、ー",task:"ミーティングはキャンセルです"},
{day:21,title:"人名、地名与品牌",focus:"专有名词读法与输入候选",task:"トウキョウ"},
{day:22,title:"片假名词汇辨析",focus:"相似外来语、语义范围与语域",task:"サービスとサポート"},
{day:23,title:"混合文字输入",focus:"汉字、平假名、片假名、数字混排",task:"AIの研究についてレポートを書きます。"},
{day:24,title:"片假名综合测验",focus:"听写式输入与外来语拆解",task:"プロジェクトのスケジュールを確認します。"}]},
{ id:"sound",title:"音韵与文字规则",range:"25–32",goal:"理解日语拍、音便、连浊和汉字读音的系统性。",lessons:[
{day:25,title:"拍与音节：日语节奏单位",focus:"长音、促音、拨音各占一拍的分析",task:"おばあさん"},
{day:26,title:"清浊音与最小对立",focus:"音位对立、听辨与词义区分",task:"かき / がき"},
{day:27,title:"连浊与复合词",focus:"连浊倾向、例外与词汇化",task:"てがみ"},
{day:28,title:"动词音便初识",focus:"て形/た形背后的音变机制",task:"かいて、よんで、いって"},
{day:29,title:"汉字音读与训读",focus:"音读、训读、熟字训与语境判断",task:"今日、明日、人気"},
{day:30,title:"同音词与语境消歧",focus:"读音相同但汉字和语义不同的词",task:"はしをわたる"},
{day:31,title:"假名与汉字混合阅读",focus:"送假名、词干与词尾边界",task:"図書館で本を借りました。"},
{day:32,title:"文字与音韵综合诊断",focus:"输入、读音、词义三路交叉验证",task:"昨日は大学で日本語を勉強しました。"}]},
{ id:"vocab",title:"核心词汇与词类",range:"33–40",goal:"建立词汇网络，理解词类、活用与常见搭配，而非孤立背词。",lessons:[
{day:33,title:"名词与指示词系统",focus:"これ/それ/あれ、ここ/そこ/あそこ",task:"これは私のノートです。"},
{day:34,title:"数词、日期与时间",focus:"助数词、日期特殊读法、时间表达",task:"三月二十日に試験があります。"},
{day:35,title:"い形容词与な形容词",focus:"词尾变化、连体修饰与并列",task:"この本は面白くて、少し難しいです。"},
{day:36,title:"动词分类与辞书形",focus:"一类、二类、三类动词；词干识别",task:"毎朝六時に起きる。"},
{day:37,title:"动词ます形与礼貌体",focus:"ます/ません/ました/ませんでした",task:"昨日は図書館で勉強しました。"},
{day:38,title:"常用副词与程度表达",focus:"もう、まだ、よく、あまり、ぜんぜん",task:"まだ宿題が終わっていません。"},
{day:39,title:"助词搭配与词汇网络",focus:"に/で/へ/を/が/は 的语义角色",task:"友達と駅で映画を見ました。"},
{day:40,title:"词汇与活用综合测验",focus:"从句子反推词类、活用和助词选择",task:"新しい研究室で先生に質問しました。"}]},
{ id:"n5",title:"基础语法与句法（N5）",range:"41–48",goal:"从单句构造到时态、否定、疑问和基本复句。",lessons:[
{day:41,title:"判断句与名词谓语",focus:"N は N です／ではありません",task:"私は大学生です。"},
{day:42,title:"存在句与位置表达",focus:"あります／います、位置名词",task:"机の上に本があります。"},
{day:43,title:"格助词与基本语序",focus:"主语、对象、地点、方向的标记",task:"私は電車で学校へ行きます。"},
{day:44,title:"动词时态与否定",focus:"非过去/过去、肯定/否定",task:"週末は働きませんでした。"},
{day:45,title:"形容词活用与比较",focus:"くない、かった、ではない、より",task:"昨日より今日は暖かいです。"},
{day:46,title:"て形与请求、许可",focus:"てください、てもいい、てはいけない",task:"ここに名前を書いてください。"},
{day:47,title:"疑问句与疑问词",focus:"何、誰、どこ、いつ、どうして、どうやって",task:"この言葉はどういう意味ですか。"},
{day:48,title:"N5 语法综合建构",focus:"语法选择、句子改写、短文阅读",task:"昨日買った本を友達に貸しました。"}]},
{ id:"n4",title:"复句与表达（N4）",range:"49–56",goal:"掌握连接、推量、意图、条件和引用，进入较长文本。",lessons:[
{day:49,title:"普通形与名词修饰",focus:"普通形、连体修饰、句内嵌套",task:"昨日読んだ論文はとても興味深かった。"},
{day:50,title:"原因、理由与逆接",focus:"ので、から、のに、けれども",task:"雨が降っているので、出かけません。"},
{day:51,title:"条件表达比较",focus:"と、ば、たら、なら 的适用条件",task:"時間があったら、図書館へ行きます。"},
{day:52,title:"意志、计划与目的",focus:"意向形、つもり、予定、ために",task:"来年、日本へ留学するつもりです。"},
{day:53,title:"可能、经验与变化",focus:"可能形、ことがある、ようになる",task:"日本語の新聞が読めるようになりました。"},
{day:54,title:"授受与视点",focus:"あげる、くれる、もらう、てあげる",task:"先生が本を貸してくださいました。"},
{day:55,title:"引用、传闻与推量",focus:"と思う、と言う、そうだ、ようだ",task:"明日は雨が降るそうです。"},
{day:56,title:"N4 语法综合分析",focus:"长句切分、从句关系、语法替换",task:"日本語を勉強し始めてから、文化にも興味を持つようになりました。"}]},
{ id:"reading",title:"阅读与信息提取",range:"57–64",goal:"训练句子切分、指代追踪、段落结构和真实材料阅读。",lessons:[
{day:57,title:"句子切分与修饰范围",focus:"长定语、主谓关系、修饰语附着",task:"新しく建てられた大学の図書館"},
{day:58,title:"指示词与篇章衔接",focus:"これ/それ/あれ 在上下文中的指代",task:"この方法には問題があります。それは時間がかかることです。"},
{day:59,title:"接续词与论述结构",focus:"しかし、つまり、たとえば、そのため",task:"しかし、結果は予想と異なっていました。"},
{day:60,title:"说明文阅读",focus:"定义、分类、因果与例证",task:"短い説明文を読み、要点を三つにまとめる。"},
{day:61,title:"新闻与公告阅读",focus:"标题、省略、日期地点与事实提取",task:"大学からのお知らせを読む。"},
{day:62,title:"叙事文本阅读",focus:"时间顺序、人物视角与省略主语",task:"短いエッセイを読む。"},
{day:63,title:"词典与语料辅助阅读",focus:"辞书形检索、词性、例句与搭配",task:"知らない言葉を文脈から推測する。"},
{day:64,title:"阅读理解综合测验",focus:"限时阅读、证据定位与日文摘要",task:"一段落を読み、根拠のある要約を書く。"}]},
{ id:"output",title:"写作、表达与综合应用",range:"65–72",goal:"把输入、词汇、语法和阅读能力转化为可检验的表达能力。",lessons:[
{day:65,title:"自我介绍与信息组织",focus:"身份、经历、兴趣与礼貌表达",task:"自己紹介を百字程度で書く。"},
{day:66,title:"日常邮件与请求",focus:"称呼、请求、感谢、结尾语",task:"先生に質問するメールを書く。"},
{day:67,title:"观点与理由表达",focus:"と思う、なぜなら、たとえば",task:"一つのテーマについて理由を二つ書く。"},
{day:68,title:"经历叙述",focus:"时间顺序、过去时与连接表达",task:"最近経験したことを書く。"},
{day:69,title:"听力转写与复述",focus:"关键词捕捉、分句听写、信息复述",task:"短い音声の内容を日本語でまとめる。"},
{day:70,title:"口语场景与语域",focus:"请求、确认、婉拒、意见表达",task:"会話を作り、自然さを検討する。"},
{day:71,title:"综合能力模拟",focus:"文字输入、语法、阅读、听力与写作",task:"制限時間内に総合課題を完成する。"},
{day:72,title:"学习诊断与下一阶段规划",focus:"错误类型分析、能力画像、N3 路线决策",task:"自分の弱点と次の目標を日本語で説明する。"}]}
];
const storageKey = "learning-workbench:japanese:v1";
type Saved = { completed:number[]; notes:Record<number,string> };
const emptySaved:Saved={completed:[],notes:{}};
export function JapaneseCourse(){
 const [selectedDay,setSelectedDay]=useState(1),[typed,setTyped]=useState(""),[feedback,setFeedback]=useState(""),[saved,setSaved]=useState<Saved>(emptySaved),[showIme,setShowIme]=useState(true);
 const current=useMemo(()=>phases.flatMap(p=>p.lessons).find(l=>l.day===selectedDay)!,[selectedDay]);
 const phase=phases.find(p=>current.day>=p.lessons[0].day&&current.day<=p.lessons[p.lessons.length-1].day)!;
 const progress=Math.round(saved.completed.length/72*100);
 useEffect(()=>{try{const raw=localStorage.getItem(storageKey);if(raw){const parsed=JSON.parse(raw);setSaved({completed:Array.isArray(parsed.completed)?parsed.completed:[],notes:parsed.notes&&typeof parsed.notes==="object"?parsed.notes:parsed.notes?{1:String(parsed.notes)}:{}});}}catch{/* retain empty state */}},[]);
 useEffect(()=>{localStorage.setItem(storageKey,JSON.stringify(saved));},[saved]);
 function checkTyping(){const a=typed.normalize("NFKC").replace(/[\s　]/g,""),b=current.task.normalize("NFKC").replace(/[\s　]/g,"");if(a===b){setFeedback("输入正确。请再读一遍，确认文字、读音和语义之间的对应关系。");setSaved(old=>({...old,completed:old.completed.includes(current.day)?old.completed:[...old.completed,current.day]}));}else setFeedback("尚未匹配。检查假名、长音、促音和标点；不要只依赖自动转换候选。");}
 return <main className="japanese-page">
 <header className="jp-header"><div><div className="jp-overline">LANGUAGE STUDY / JAPANESE</div><h1>日本語 <span>Japanese</span></h1><p>72 个学习日 · 从输入法到独立阅读与表达</p></div><div className="jp-header-stat"><strong>{progress}%</strong><span>课程进度</span><div className="jp-progress"><i style={{width:progress+"%"}}/></div></div></header>
 <div className="jp-layout">
 <aside className="jp-rail"><div className="jp-rail-title">COURSE OUTLINE <span>72 DAYS</span></div>{phases.map(item=>{const active=item.id===phase.id,done=item.lessons.filter(l=>saved.completed.includes(l.day)).length;return <section className={"jp-phase "+(active?"is-active":"")} key={item.id}><button className="jp-phase-button" onClick={()=>setSelectedDay(item.lessons[0].day)}><span className="jp-phase-range">{item.range}</span><strong>{item.title}</strong><small>{done}/{item.lessons.length}</small></button>{active&&<div className="jp-day-list">{item.lessons.map(lesson=><button key={lesson.day} className={"jp-day-button "+(lesson.day===selectedDay?"selected":"")} onClick={()=>{setSelectedDay(lesson.day);setTyped("");setFeedback("");}}><span>{String(lesson.day).padStart(3,"0")}</span>{lesson.title}{saved.completed.includes(lesson.day)&&<b>✓</b>}</button>)}</div>}</section>})}</aside>
 <section className="jp-lesson"><div className="jp-lesson-meta"><span>DAY {String(current.day).padStart(3,"0")}</span><span>{phase.title}</span><span>{saved.completed.includes(current.day)?"已完成":"进行中"}</span></div><h2>{current.title}</h2><p className="jp-focus">{current.focus}</p>
 {current.day===1?<><section className="jp-lesson-block"><div className="jp-block-label">01 / SYSTEM SETUP</div><h3>先配置日语输入法</h3><ol><li>打开 macOS「系统设置」→「键盘」→「文本输入」→「编辑」。</li><li>点击「＋」，选择「日语」→「罗马字输入（Japanese – Romaji）」并添加。</li><li>使用 <kbd>Control</kbd> + <kbd>Space</kbd> 切换输入源；在输入框中键入罗马字。</li><li>按 <kbd>Space</kbd> 查看汉字候选，按 <kbd>Enter</kbd> 确认；按 <kbd>Esc</kbd> 取消候选。</li></ol><button className="jp-text-button" onClick={()=>setShowIme(v=>!v)}>{showIme?"收起":"显示"}输入法检查</button>{showIme&&<div className="jp-ime-check"><span>输入法检查</span><p>在下方输入框键入 <code>konnichiwa</code>，确认能否转换为「こんにちは」。</p></div>}</section><section className="jp-lesson-block"><div className="jp-block-label">02 / INPUT MODEL</div><h3>理解输入过程</h3><div className="jp-input-flow"><span>konnichiwa</span><b>→</b><span>こんにちは</span><b>→</b><span>确认文本</span></div><p>罗马字只是输入编码，不是日语本身。练习目标是熟练调用 IME，并逐渐摆脱对罗马字提示的依赖。</p></section></>:<section className="jp-lesson-block"><div className="jp-block-label">01 / CONCEPT</div><h3>本日重点</h3><p>{current.focus}</p><p>先完成独立输入，再检查文字结构、读音规则和词汇意义。若发生错误，记录错误类型，而不是直接抄写正确答案。</p></section>}
 <section className="jp-typing-card"><div className="jp-block-label">02 / TYPING PRACTICE</div><div className="jp-typing-prompt">请准确输入：</div><div className="jp-target">{current.task}</div><label htmlFor="jp-typing">日语输入</label><textarea id="jp-typing" rows={3} value={typed} onChange={e=>{setTyped(e.target.value);setFeedback("");}} placeholder="切换到日语输入法后，在这里输入……"/><div className="jp-typing-actions"><button className="jp-primary" onClick={checkTyping}>检查输入</button><button onClick={()=>{setTyped("");setFeedback("");}}>清空</button><span>{typed.length} 字符</span></div>{feedback&&<p className={"jp-feedback "+(feedback.startsWith("输入正确")?"success":"")} role="status">{feedback}</p>}</section>
 <section className="jp-lesson-block jp-reflection"><div className="jp-block-label">03 / REFLECTION</div><h3>学习记录</h3><textarea rows={4} value={saved.notes[current.day]||""} onChange={e=>setSaved(old=>({...old,notes:{...old.notes,[current.day]:e.target.value}}))} placeholder="记录输入错误、难以区分的假名或尚未理解的规则。"/></section>
 <div className="jp-next-row"><button disabled={current.day===1} onClick={()=>{setSelectedDay(current.day-1);setTyped("");setFeedback("");}}>← 上一日</button><button className="jp-primary" disabled={current.day===72} onClick={()=>{setSelectedDay(current.day+1);setTyped("");setFeedback("");}}>下一日 →</button></div></section>
 <aside className="jp-context"><div className="jp-context-card"><div className="jp-block-label">YOUR PROGRESS</div><strong>{saved.completed.length}<small> / 72</small></strong><p>已完成学习日</p><div className="jp-progress"><i style={{width:progress+"%"}}/></div><span>{progress}% 完成</span></div><div className="jp-context-card"><div className="jp-block-label">CURRENT PHASE</div><h3>{phase.title}</h3><p>{phase.goal}</p><span>DAY {phase.range}</span></div><div className="jp-context-card"><div className="jp-block-label">INPUT TARGET</div><strong className="jp-context-target">{current.task}</strong><p>建议先不看罗马字提示，直接通过日语输入法完成输入。</p></div><div className="jp-context-card jp-hint-card"><div className="jp-block-label">MACOS SHORTCUT</div><p><kbd>Control</kbd> + <kbd>Space</kbd><br/>切换输入源</p><p><kbd>Space</kbd> 候选转换<br/><kbd>Enter</kbd> 确认</p></div></aside>
 </div></main>;
}
