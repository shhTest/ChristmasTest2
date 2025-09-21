# views.py
from django.http import JsonResponse
import random
from django.http import StreamingHttpResponse
from django.utils.timezone import now, make_aware
import datetime
import time

# 歌詞陣列
LYRICS = [
    "歌詞由前端一次性 fetch(資料來源：後端）",
    "We wish you a Merry Christmas",
    "And a Happy New Year",
]

EMOJIS = ["🎄", "🎅", "🎁", "✨", "🌟", "🔔","🎀", "🎉", "🎈"]

def lucky_message(request):
    return JsonResponse({"lyrics": LYRICS})

def emojis(request):
    emoji_with_props = [
        {
            "char": e,
            "left": random.uniform(0, 100),
            "size": random.uniform(20, 50),
            "duration": random.uniform(5, 10),
        }
        for e in EMOJIS
    ]
    return JsonResponse({"emojis": emoji_with_props})

#  隨機產生 10 片雪花的屬性（位置、大小、下落時間）
def snowflakes(request):
    snowflakes = [
        {
            "left": random.uniform(0, 100),
            "size": random.uniform(5, 15),
            "duration": random.uniform(5, 10),
        }
        for _ in range(10)  # 每次給 10 個雪花
    ]
    return JsonResponse({"snowflakes": snowflakes})

def lucky_number(request):
    number = random.randint(1, 100)  # 產生 1~100 的隨機數
    return JsonResponse({"number": number})
    
def countdown_sse(request):
    def event_stream():
        while True:
            # 目標時間：今年聖誕節（加上時區資訊）
            target_naive = datetime.datetime(now().year, 12, 25, 0, 0, 0)
            target = make_aware(target_naive)  # 轉成 timezone aware

            delta = target - now()
            seconds = max(int(delta.total_seconds()), 0)

            yield f"data: {{\"seconds\": {seconds}}}\n\n"
            time.sleep(1)

    response = StreamingHttpResponse(event_stream(), content_type="text/event-stream")
    response['Cache-Control'] = 'no-cache'
    response['X-Accel-Buffering'] = 'no'
    return response