// components/mission/MissionScene.jsx
import { useState } from "react"
import "./MissionScene.css"
import "../../styles/shared.css"
import { useAppContext } from "../../state/AppContext"
import MissionTopBar   from "./MissionTopBar"
import StepperBar      from "./StepperBar"
import BriefStep       from "./steps/BriefStep"
import InvestigateStep from "./steps/InvestigateStep"
import FixStep         from "./steps/FixStep"
import TestStep        from "./steps/TestStep"
import DeployStep      from "./steps/DeployStep"

const STEP_ORDER = ["brief", "investigate", "fix", "test", "deploy"]

const STEP_HEADERS = {
  brief:       { label: "Mission Brief",            icon: "📋", color: "#c8a020" },
  investigate: { label: "Investigate the Incident", icon: "🔍", color: "#7899ff" },
  fix:         { label: "Apply the Fix",            icon: "🔧", color: "#ffaa55" },
  test:        { label: "Run the Test Suite",       icon: "🧪", color: "#aa77ff" },
  deploy:      { label: "Deploy & Review",          icon: "🚀", color: "#66cc88" },
}

export default function MissionScene({ missionId, adventurer }) {
  const { state, dispatch } = useAppContext()
  const mission = state.missions.find(m => m.id === missionId)

  const [currentStep,    setCurrentStep]    = useState("brief")
  const [completedSteps, setCompletedSteps] = useState([])

  if (!mission) return (
    <div className="ms-root" style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"100vh" }}>
      <div style={{ fontFamily:"var(--font-head)", color:"#ff6666", fontSize:"0.85rem", letterSpacing:"2px" }}>
        MISSION #{missionId} NOT FOUND
      </div>
    </div>
  )

  const stepData       = mission.steps?.find(s => s.id === currentStep)
  const adventurerRank = adventurer?.rank || "F"
  const guidance = {
    showHints: true, highlightBlanks: true,
    showLogAnalysis: true, showConceptExplainer: true,
    ...mission.guidance?.[adventurerRank],
  }

  const goToStep = (next) => {
    setCompletedSteps(p => p.includes(currentStep) ? p : [...p, currentStep])
    setCurrentStep(next)
  }

  const handleComplete = () => {
    dispatch({ type: "COMPLETE_MISSION", payload: { missionId: mission.id, isSuccess: true, xpReward: mission.rewardXP || 250 } })
    setTimeout(() => dispatch({ type: "ENTER_DASHBOARD" }), 300)
  }

  const header = STEP_HEADERS[currentStep]

  return (
    <div className="ms-root">
      <MissionTopBar mission={mission} adventurerRank={adventurerRank} onReturn={() => dispatch({ type: "ENTER_DASHBOARD" })} />

      <div style={{ paddingTop: "1rem" }}>
        <StepperBar currentStep={currentStep} completedSteps={completedSteps} />
      </div>

      <div className="ms-content">
        {/* Step header */}
        {currentStep !== "brief" && (
          <div className="ms-step-header" style={{ "--step-color": header.color }}>
            <span className="ms-step-header__icon">{header.icon}</span>
            <span className="ms-step-header__title" style={{ color: header.color }}>{header.label}</span>
            <div className="ms-step-header__line" style={{ background: `linear-gradient(90deg, ${header.color}44, transparent)` }} />
          </div>
        )}

        {currentStep === "brief" && (
          <BriefStep mission={mission} guidance={guidance} onNext={() => goToStep("investigate")} />
        )}
        {currentStep === "investigate" && stepData && (
          <InvestigateStep step={stepData} guidance={guidance} onNext={() => goToStep("fix")} />
        )}
        {currentStep === "fix" && stepData && (
          <FixStep step={stepData} guidance={guidance} adventurerRank={adventurerRank} onNext={() => goToStep("test")} />
        )}
        {currentStep === "test" && stepData && (
          <TestStep step={stepData} onNext={() => goToStep("deploy")} />
        )}
        {currentStep === "deploy" && stepData && (
          <DeployStep step={stepData} mission={mission} onComplete={handleComplete} />
        )}
      </div>
    </div>
  )
}