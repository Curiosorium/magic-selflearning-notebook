"""Import the reviewed daily syllabus once per personal project."""
import re
from pathlib import Path

SOURCE = Path(__file__).with_name("Yau-LaTeX-96Days.md")
TEMPLATE = "yau-daily-96"


def syllabus():
    text = SOURCE.read_text(encoding="utf-8")
    sections = re.split(r"^### Day (\d{3}) · (.+)$", text, flags=re.M)
    days = []
    for number, title, content in zip(sections[1::3], sections[2::3], sections[3::3]):
        if int(number) != len(days) + 1:
            raise ValueError("学习日编号不连续")
        fields = dict(re.findall(r"^- \*\*(.+?)\*\*　(.+)$", content, re.M))
        exam = int(number) >= 93
        example = "交卷后例题" if exam else "课堂例题"
        lesson = fields["讲授"] + "\n\n**" + example + "**　" + fields[example]
        exercise = fields["独立题"]
        if exam:
            lesson = "闭卷 · 先独立完成，交卷后再复盘。"
            exercise += "\n\n**交卷后复盘**　" + fields["讲授"] + fields[example]
        days.append(dict(title=title, topics=lesson, reading=fields["LaTeX 写作"],
                         assignment=exercise+"\n\n**验收**　"+fields["验收"]))
    if len(days) != 96:
        raise ValueError("大纲须包含 96 个学习日")
    return dict(title="丘成桐竞赛 × LaTeX · 96 个学习日", kind="competition",
                current_level="熟悉基础 Python，从求和、求积和 LaTeX 语法起步。",
                goal="逐日掌握应用与计算数学，独立推导、验证并用 LaTeX 写出解答。",
                overview=sections[0].strip()+"\n\n## 参考书与查阅路径"+text.split("## 参考书与查阅路径", 1)[1],
                days=days)
