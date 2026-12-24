from pathlib import Path
import json,zipfile
p=Path(__file__).resolve().parent
out=p/'release'/json.loads((p/'manifest.json').read_text(encoding='utf-8-sig'))['version']
v=out/'概念词典体验库'
plugin=v/'.obsidian/plugins/concept-glossary-helper'
plugin.mkdir(parents=True,exist_ok=False)
for f in ['manifest.json','main.js','styles.css']:
 (plugin/f).write_text((p/f).read_text(encoding='utf-8-sig'),encoding='utf8')
(v/'.obsidian/app.json').write_text('{"defaultViewMode":"preview"}',encoding='utf8')
def note(k,s):
 f=v/(k+'.md')
 f.parent.mkdir(parents=True,exist_ok=True)
 f.write_text(s,encoding='utf8')
note('从这里开始','''# 先点一下「压缩」

录音里有几个字特别响，给人声加点[[压缩]]。文件太大发不出去，再把文件[[压缩]]一下。

这两个词看起来一模一样。点第二个，看看哪条解释和文件大小有关。

## 再试试一个没学过的词

片头的字突然停住，看着有点生硬。老师说，给它加点[[缓动]]就好了。

点「缓动」，看看你想怎么学。选「向 AI 提问」可以先看问题，选「新建空白词条」可以自己写。点「继续阅读」就能回到这里。

不想切换窗口？先复制下面这段话，再点「缓动」→「向 AI 提问」→「已有回答」。

> 想想公交车靠站。司机会提前松油门，让车慢慢停稳。动画里的字也可以这样动。快到终点时，每一帧都比上一帧少走一点，看起来就不会像撞上墙一样突然停住。

## 试试用回答里的标题

录音时，每秒记录很多次声音的变化，这个过程叫[[采样]]。

复制下面两行，点「采样」→「向 AI 提问」→「已有回答」，粘贴后看看词条名下面的选项。

~~~markdown
# 音频采样
就像相机每秒拍很多张照片，录音设备也会每秒记录很多次声音的变化。
~~~

## 如果已经有一篇解释

我在画图时学过[[贝塞尔曲线]]，怎么做动画也用得上它？

按住 Alt 点「贝塞尔曲线」，选「补充解释」。新写的内容会加在旧笔记下面。

例子也可以用这一句。

> 在动画里，曲线能告诉你物体什么时候跑得快、什么时候慢下来。假如横轴是时间，纵轴是走过的距离，曲线越陡的地方，物体就走得越快。

点词后直接打开了空白页？先启用「概念词典助手」，回到这篇笔记，切到阅读视图再试。在编辑模式下，把光标放进链接，按 Ctrl+P，搜索「查词或更改链接」。
''')
note('纠正旧链接','''# 点开才发现连错了

这次把素材打包成 ZIP 后，[[动态范围压缩|压缩]]到底省了多少空间？

点进去看看。这句话明明在讲文件，打开的却是人声处理。

回到这里，按住 Alt 再点一次「压缩」。选「连错了，换一篇」，找到「数据压缩」，再点「只改这一处」。''')
for k,d,txt in [('动态范围压缩','音频','把特别响的几个字压低一点，让人声听起来更均匀。'),('数据压缩','计算机','让文件占的空间更小，方便保存或发送。'),('贝塞尔曲线','设计','画一条弯路时，可以先定好起点和终点，再拖动两端的小手柄，改变路拐弯的方向和幅度。')]:
 note('概念词典/'+k,'---\ntype: 概念词典\ndomain: '+d+('\naliases: [压缩]' if k!='贝塞尔曲线' else '')+'\n---\n# '+k+'\n\n'+txt+'\n')
def pack(name,pairs):
 name=name.replace('.zip','-'+out.name+'.zip')
 with zipfile.ZipFile(out/name,'w',8) as z:
  for f,arc in pairs:z.write(f,arc)
  z.write(p/'README.md','README.md')
 with zipfile.ZipFile(out/name) as z:
  assert not z.testzip()
  assert not any('node_modules' in k or '..' in k for k in z.namelist())
  print(name,len(z.namelist()))
pack('concept-glossary-demo.zip',[(f,f.relative_to(out)) for f in v.rglob('*') if f.is_file()])
pack('concept-glossary-helper.zip',[(f,f.relative_to(plugin.parent)) for f in plugin.iterdir()])
pack('concept-glossary-helper-source.zip',[(p/f,f) for f in 'main.ts core.ts manifest.json styles.css test.cjs package.json package-lock.json tsconfig.json pack.py'.split()])
