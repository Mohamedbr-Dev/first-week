import { useAppContext } from "./state/AppContext"

import VisitorForm from "./components/VisitorForm"
import Quiz from "./components/Quiz/Quiz"
import QuizFailed from "./components/QuizFailed"
import SuccessScreen from "./components/SuccessScreen"
import DashboardScene from "./components/dashboard/DashboardScene"
import MissionScene from "./components/mission/MissionScene"

function App() {
  const { state } = useAppContext()

  switch (state.stage) {

    case "VISITOR":
      return <VisitorForm />

    case "QUIZ":
      return <Quiz />

    case "QUIZ_FAILED":
      return <QuizFailed />

    case "SUCCESS":
      return <SuccessScreen />

    case "DASHBOARD":
      return <DashboardScene adventurer={state.adventurer} />

    case "MISSION_ACTIVE":
      return <MissionScene 
        missionId={state.activeMissionId} 
        adventurer={state.adventurer}
      />

    default:
      return null
  }
}

export default App
