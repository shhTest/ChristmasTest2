import React, { useEffect, useState } from "react";

const App = () => {
  const [lyrics, setLyrics] = useState([]);
  const [displayedLyrics, setDisplayedLyrics] = useState([]);
  const [index, setIndex] = useState(0);
  const [snowflakes, setSnowflakes] = useState([]);
  const [luckyNumber, setLuckyNumber] = useState(null);
  const [emojis, setEmojis] = useState([]);
  const [countdown, setCountdown] = useState(null); // SSE 推送倒數秒數

  // ========================
  // 取得歌詞
  // ========================
  useEffect(() => {
    const fetchLyrics = async () => {
      try {
        const res = await fetch("/api/lucky/");
        const data = await res.json();
        if (Array.isArray(data.lyrics)) setLyrics(data.lyrics);
      } catch (err) {
        console.error("Lyrics fetch error:", err);
      }
    };
    fetchLyrics();
  }, []);

  // ========================
  // 歌詞逐行顯示
  // ========================
  useEffect(() => {
    if (!lyrics.length || index >= lyrics.length) return;
    const interval = setInterval(() => {
      setDisplayedLyrics((prev) => [...prev, lyrics[index]]);
      setIndex((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [lyrics, index]);

  // ========================
  // 取得固定彩燈 emojis
  // ========================
  useEffect(() => {
    const fetchEmojis = async () => {
      try {
        const res = await fetch("/api/emojis/");
        const data = await res.json();
        if (Array.isArray(data.emojis)) {
          setEmojis(data.emojis.map((e) => e.char));
        }
      } catch (err) {
        console.error("Emojis fetch error:", err);
      }
    };
    fetchEmojis();
  }, []);

  // ========================
  // 取得幸運數字（固定，樹頂）
  // ========================
	useEffect(() => {
	  const fetchLuckyNumber = async () => {
		try {
		  const res = await fetch("/api/lucky-number/");
		  const data = await res.json();
		  if (typeof data.number === "number") setLuckyNumber(data.number);
		} catch (err) {
		  console.error("Lucky number fetch error:", err);
		}
	  };

	  fetchLuckyNumber(); // 頁面載入先抓一次
	  const interval = setInterval(fetchLuckyNumber, 5000); // 每 5 秒抓一次

	  return () => clearInterval(interval);
	}, []);


  // ========================
  // SSE 取得倒數秒數
  // ========================
  useEffect(() => {
    const eventSource = new EventSource("/api/countdown-sse/");
    eventSource.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (typeof data.seconds === "number") setCountdown(data.seconds);
    };
    eventSource.onerror = (err) => {
      console.error("SSE error:", err);
      eventSource.close();
    };
    return () => eventSource.close();
  }, []);

  // ========================
  // 雪花掉落
  // ========================
useEffect(() => {
  const interval = setInterval(() => {
    const newSnowflake = {
      id: Date.now() + Math.random(),
      left: Math.random() * 100,
      size: Math.random() * 15 + 10,
      duration: Math.random() * 5 + 5,
    };

    setSnowflakes((prev) => [...prev, newSnowflake]);

    // 移除已經落下的雪花
    setTimeout(() => {
      setSnowflakes((prev) => prev.filter((s) => s.id !== newSnowflake.id));
    }, newSnowflake.duration * 1000); // 對應動畫秒數
  }, 200);

  return () => clearInterval(interval);
}, []);


  return (
    <div
      style={{
        backgroundColor: "black",
        color: "yellow",
        minHeight: "100vh",
        textAlign: "center",
        fontFamily: "monospace",
        position: "relative",
        overflow: "hidden",
        paddingTop: "20px",
      }}
    >
      {/* 幸運數字固定在樹頂上方 */}
      {luckyNumber !== null && (
        <div
          style={{
            position: "absolute",
            top: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: "36px",
            color: "gold",
          }}
        >
          🎉 明年幸運數字: {luckyNumber} 🎉
        </div>
      )}

      {/* SSE 倒數秒數 */}
      {countdown !== null && (
        <div
          style={{
            position: "absolute",
            top: "80px",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: "28px",
            color: "lime",
          }}
        >
          🎄 距離聖誕還有 {countdown} 秒 🎄
        </div>
      )}

      {/* 雪花 */}
      {snowflakes.map((s) => (
        <div
          key={s.id}
          style={{
            position: "absolute",
            top: 0,
            left: `${s.left}%`,
            fontSize: `${s.size}px`,
            color: "white",
            animation: `fall ${s.duration}s linear`,
          }}
        >
          ❄️
        </div>
      ))}

      {/* 樹葉（往下移） */}
      <div
        style={{
          margin: "0 auto",
          marginTop: "150px", // 下移讓倒數和幸運數字不重疊
          width: 0,
          borderLeft: "200px solid transparent",
          borderRight: "200px solid transparent",
          borderBottom: "400px solid green",
          position: "relative",
        }}
      ></div>

      {/* 樹幹 */}
      <div
        style={{
          width: "40px",
          height: "80px",
          backgroundColor: "sienna",
          margin: "0 auto",
          marginTop: "-10px",
        }}
      ></div>

      {/* 樹底下固定彩燈 */}
      <div style={{ fontSize: "32px", marginTop: "10px" }}>
        {emojis.map((emoji, idx) => (
          <span key={idx} style={{ margin: "0 5px" }}>
            {emoji}
          </span>
        ))}
      </div>

      {/* 歌詞逐行 */}
      <div style={{ marginTop: "30px", fontSize: "24px", lineHeight: "2em" }}>
        {displayedLyrics.map((line, idx) => (
          <div key={idx}>{line}</div>
        ))}
      </div>

      {/* CSS 雪花動畫 */}
      <style>
        {`
          @keyframes fall {
            0% { transform: translateY(-20px); opacity: 1; }
            100% { transform: translateY(100vh); opacity: 0; }
          }
        `}
      </style>
    </div>
  );
};

export default App;
