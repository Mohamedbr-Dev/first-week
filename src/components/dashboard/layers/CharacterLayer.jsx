function CharacterLayer({ adventurer }) {

  if (!adventurer) return null

  if (!adventurer.avatar) return null

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 3,
      }}
    >
      <img
        src={adventurer.avatar}
        alt="character"
        style={{ height: "70vh" ,
          borderRadius: "50% 50% 0 0",
          margin: -3,
        }}
      />
    </div>
  )
}

export default CharacterLayer
