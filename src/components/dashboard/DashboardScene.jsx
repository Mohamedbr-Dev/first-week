import { useState } from "react"
import { useAppContext } from "../../state/AppContext"
import { MISSION_STATUS,ACTIONS } from "../../state/initialState"

import BackgroundLayer from "./layers/BackgroundLayer"
import CharacterLayer from "./layers/CharacterLayer"
import MissionBoardLayer from "./layers/MissionBoardLayer"
import UILayer from "./layers/UILayer"
import MissionOverlay from "./overlays/MissionOverlay"
import AdventurerCard from "../AdventurerCard"
import MyMissionsLayer from "./layers/MyMissionsLayer"
import NotificationsLayer from "./layers/NotificationsLayer"  
import NotificationsOverlay from "./overlays/NotificationsOverlay"
import AdventurerCrest from "../AdventurerCrest"
import { RANKS } from "../../domain/models/RankConfig"

import { canAcceptMission } from "../../domain/engines/RankSystem"
import { missions as staticMissions } from "../../data/missions"
import { useEffect } from "react";



function DashboardScene({ adventurer }) {

  const { state, dispatch } = useAppContext();

  const [activeOverlay, setActiveOverlay] = useState(null)
  const [selectedMission, setSelectedMission] = useState(null)
  const [showCard, setShowCard] = useState(false);
  const [showMyMissions, setShowMyMissions] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);  // ← جديد

  const openCard = () => setActiveOverlay("CARD")
  const toggleMyMissions = () => setShowMyMissions(prev => !prev);
  const closeNotifications = () => setShowNotifications(false);
  const unreadNotifications = state.notifications.filter(n => !n.read).length;

  const toggleNotifications = () => {
  if (!showNotifications) {
    // عند الفتح فقط
    dispatch({ type: ACTIONS.MARK_NOTIFICATIONS_READ });
  }
  setShowNotifications(prev => !prev);
};
  const openMission = (mission) => {
    const existing = state.missions.find(m => m.id === mission.id)

    // إذا كانت Pending → لا تفتح
    if (existing?.status === MISSION_STATUS.PENDING) {
      return
    }

    // دمج البيانات الكاملة من mergedMissions مع state
    const fullMission = mergedMissions.find(m => m.id === mission.id) || mission
    const merged = existing ? { ...fullMission, ...existing } : fullMission

    setSelectedMission(merged)
    setActiveOverlay("MISSION")
  }

  const closeOverlay = () => {
    setActiveOverlay(null)
    setSelectedMission(null)
  }

  const closeMyMissions = () => setShowMyMissions(false);

  // دمج البيانات الثابتة مع حالة المستخدم
  const mergedMissions = staticMissions.map(m => {
    const userMission = state.missions.find(sm => sm.id === m.id)
    return userMission ? { ...m, ...userMission } : m
  })

  
  // في DashboardScene.jsx (داخل الـ function)

// في DashboardScene.jsx، استبدل useEffect بـ هذا

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const toApproveNow = state.pendingApprovalJobs.filter(job => job.approveAt <= now);

      if (toApproveNow.length > 0) {
        toApproveNow.forEach(job => {
          const mission = state.missions.find(m => m.id === job.missionId);
          if (mission) {
            dispatch({
              type: ACTIONS.APPROVE_MISSION,
              payload: {
                missionId: job.missionId,
                title: mission.title,
              },
            });
          }
        });

        dispatch({
          type: "CLEAN_APPROVED_JOBS",
          payload: toApproveNow.map(j => j.missionId),
        });
      }
    }, 1000); // تحقق كل ثانية

    return () => clearInterval(interval);
  }, [state.pendingApprovalJobs, state.missions, dispatch]);


  return (
    <div className="dash" style={{ position: "relative", height: "100vh", overflow: "hidden" }}>
      
      <BackgroundLayer />
      <CharacterLayer adventurer={adventurer} />
      <AdventurerCrest adventurer={adventurer} ranks={RANKS} />

  
        <MissionBoardLayer 
          onMissionClick={openMission} 
          missions={mergedMissions} 
        />
      

      {showMyMissions && (
        <MyMissionsLayer 
          onMissionClick={openMission}
          onClose={() => setShowMyMissions(false)}  
          MISSION_STATUS={MISSION_STATUS}
          ACTIONS={ACTIONS}
          mergedMissions={mergedMissions}
        />
      )}

      {showNotifications && (
        <NotificationsOverlay 
          notifications={state.notifications}
          onClose={closeNotifications}
          unreadCount={unreadNotifications} 
          mergedMissions={mergedMissions}  // ← أضف ده عشان البحث عن المهمة
          openMission={openMission}
        />
      )}

      <NotificationsLayer 
        onNotificationsClick={toggleNotifications} 
        unreadCount={unreadNotifications} 
      /> 
        

      <UILayer 
        onCardClick={openCard}
        onMyMissionsClick={toggleMyMissions}
      />

      {activeOverlay === "CARD" && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(4px)',
          }}
          onClick={closeOverlay}
        >
          <div onClick={e => e.stopPropagation()}>
            <AdventurerCard adventurer={adventurer} />
          </div>
        </div>
      )}

      {activeOverlay === "MISSION" && (
        <MissionOverlay
          mission={selectedMission}
          canAcceptMission={canAcceptMission}
          adventurer={adventurer}
          onClose={closeOverlay}
        />
      )}
    </div>
  )
}

export default DashboardScene