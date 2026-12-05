from manim import *
import os, json
config.pixel_width=1920; config.pixel_height=1080; config.frame_rate=30
BONE="#E8DFCC"
SPEC={"H1":(["three nights running"],5.0,0.37,1.5),
      "H2":(["we shall see her spirit","in the narrow path"],3.4,0.3,2.9),
      "H3":(["They are gone."],1.8,0.4,1.0),
      "H4":(["we shall see her spirit","in the narrow path"],4.1,0.45,3.0)}
class Hand(Scene):
    def construct(self):
        lines,D,s,w=SPEC[os.environ["HID"]]
        ts=[Text(l,font="Homemade Apple",color=BONE,font_size=64) for l in lines]
        g=VGroup(*ts).arrange(DOWN,buff=0.4,aligned_edge=LEFT)
        if len(ts)>1: ts[1].shift(RIGHT*1.2)
        g.move_to([0,-2.05+0.45*(len(ts)-1)*0.5,0])
        self.wait(s)
        tot=sum(len(l) for l in lines)
        for t,l in zip(ts,lines):
            self.play(Write(t),run_time=w*len(l)/tot,rate_func=linear)
        hold=D-s-w-0.4
        if hold>0: self.wait(hold)
        self.play(FadeOut(g),run_time=0.4)
