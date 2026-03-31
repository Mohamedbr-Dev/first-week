// layers/BackgroundLayer.jsx
// الخلفية الجديدة: guild hall بدون صبورة (الصبورة منفصلة في MissionBoardLayer)
function BackgroundLayer() {
  return (
    <div style={{
      position: "absolute",
      inset: 0,
      zIndex: 1,
      background: "url('/images/bg_guild_hall1.png') center/cover no-repeat",
    }} />
  )
}

export default BackgroundLayer