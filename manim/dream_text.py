from manim import *
config.pixel_width=1920; config.pixel_height=1080; config.frame_rate=30
BONE="#E8DFCC"
class DreamText(Scene):
    def construct(self):
        l1=Text("we shall see her spirit", font="Homemade Apple", color=BONE, font_size=62)
        l2=Text("in the narrow path", font="Homemade Apple", color=BONE, font_size=62)
        g=VGroup(l1,l2).arrange(DOWN, buff=0.45, aligned_edge=LEFT)
        l2.shift(RIGHT*1.4)
        g.move_to([0.0,0.55,0])
        self.wait(1.0)
        self.play(Write(l1), run_time=2.6, rate_func=linear)
        self.play(Write(l2), run_time=2.1, rate_func=linear)
        self.wait(2.3)
