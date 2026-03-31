import { createVisitor } from "../domain/models/Visitor"
import { createAdventurer } from "../domain/models/Adventurer"
import { evaluateQuiz } from "../domain/engines/QualificationEngine"
import { applyXp } from "../domain/engines/ProgressionEngine"
import { MISSION_STATUS,ACTIONS } from "./initialState";  



const approvalMessages = [
  "The guild elders have reviewed your petition and found it worthy. The path is now open.",
  "A senior scribe has affixed the seal of acceptance upon your scroll. Proceed, adventurer.",
  "From the inner chamber comes word: your request carries favor. You are cleared to embark.",
  "The high council has spoken — your quest is sanctioned. May your code be ever sharp.",
  "The guildmaster's quill has danced across the parchment. Acceptance is granted."
];

const rejectionMessages = [
  "The elders have deliberated… your current rank does not yet suffice for this undertaking.",
  "A scribe has noted: this mission requires greater deeds in your ledger. Return when stronger.",
  "The council finds your skills unready for this peril. Seek further trials to prove yourself.",
  "The scroll is returned unmarked. Your experience must grow before such a burden may be borne.",
  "The guildmaster regrets — this quest lies beyond your present station. Train, then ask again."
];
export function appReducer(state, action) {
  switch (action.type) {

    case "REGISTER_VISITOR": {
      const { name, email } = action.payload

      const visitor = createVisitor({
        id: Date.now(),
        name,
        email,
      })

      return {
        ...state,
        visitor,
        stage: "QUIZ",
        lastEvent: "REGISTER_VISITOR"
      }
    }

    case "SUBMIT_QUIZ": {
      const result = evaluateQuiz(action.payload.answers)

      if (!result.passed) {
        return {
          ...state,
          quizResult: result,
          stage: "QUIZ_FAILED",
          lastEvent: "QUIZ_FAILED"
        }
      }

      const adventurer = createAdventurer({
        id: Date.now(),
        name: state.visitor.name,
        email: state.visitor.email,
        avatar: state.visitor.avatar
      })

      return {
        ...state,
        quizResult: result,
        adventurer,
        stage: "SUCCESS",
        lastEvent: "QUIZ_PASSED"
      }
    }

    case "ENTER_DASHBOARD": {
      return {
        ...state,
        stage: "DASHBOARD",
        activeMissionId: null,
        lastEvent: "ENTERED_DASHBOARD"
      }
    }

    case "ENTER_MISSION": {
      return {
        ...state, 
        stage: "MISSION_ACTIVE",
        lastEvent: "ENTERED_MISSION"
      }
    }

    case "GAIN_XP": {
      const gained = action.payload.amount || 0;
      const updatedAdventurer = applyXp(state.adventurer, gained);

      let notifications = [...state.notifications];

      if (updatedAdventurer.rankUp) {
        notifications.push({
          id: Date.now(),
          type: "rankup",
          message: `Great promotion! You are now ${updatedAdventurer.rank} in the Adventurers' Guild!`,
          createdAt: Date.now(),
          read: false,
        });
      }

      return {
        ...state,
        adventurer: updatedAdventurer,
        notifications,
        lastEvent: updatedAdventurer.rankUp ? "RANK_UP" : "XP_GAINED",
      };
    }
    case ACTIONS.REQUEST_MISSION: {
      const newMission = {
        ...action.payload,  // ← هذا هو التصحيح الأساسي
        status: MISSION_STATUS.PENDING,
        isPaid: false,
        hasStarted: false,
        hasVisited: false,
        requestedAt: Date.now(),
      };

      const rejectionChance = 0.12; // 12% احتمال رفض (يمكن تعديله)
      if (Math.random() < rejectionChance) {
        const delaySeconds = Math.floor(Math.random() * 20) + 5;
        const rejectAt = Date.now() + delaySeconds * 1000;

        const randomRejection = rejectionMessages[Math.floor(Math.random() * rejectionMessages.length)];

        return {
          ...state,
          missions: [...state.missions, { ...newMission, status: MISSION_STATUS.REJECTED }],
          notifications: [
            ...state.notifications,
            {
              id: Date.now(),
              type: "warning",
              message: randomRejection,
              createdAt: Date.now(),
              read: false,
              relatedMissionId: newMission.id,
            },
          ],
          lastEvent: "MISSION_REJECTED",
        };
      }

      // المسار الطبيعي: قبول بعد تأخير
      const delaySeconds = Math.floor(Math.random() * 38) + 8;
      const approveAt = Date.now() + delaySeconds * 1000;

      console.log(`Mission "${newMission.title}" queued for approval in ~${delaySeconds} seconds`);

      return {
        ...state,
        missions: [...state.missions, newMission],
        pendingApprovalJobs: [
          ...state.pendingApprovalJobs,
          { missionId: newMission.id, approveAt }
        ],
        notifications: [
          ...state.notifications,
          {
            id: Date.now(),
            type: "info",
            message: "Your petition has been received by the scribes. Judgment shall come in due time.",
            createdAt: Date.now(),
            read: false,
            relatedMissionId: newMission.id,
          },
        ],
        lastEvent: "MISSION_REQUESTED",
      };
    }

   case ACTIONS.APPROVE_MISSION: {
      const { missionId, title } = action.payload;

      const randomApproval = approvalMessages[Math.floor(Math.random() * approvalMessages.length)];

      return {
        ...state,
        missions: state.missions.map(m =>
          m.id === missionId
            ? { ...m, status: MISSION_STATUS.APPROVED }
            : m
        ),
        notifications: [
          ...state.notifications,
          {
            id: Date.now(),
            type: "success",
            message: randomApproval,
            createdAt: Date.now(),
            read: false,
            relatedMissionId: missionId,
          },
        ],
        lastEvent: "MISSION_APPROVED",
      };
    }

    case ACTIONS.START_MISSION: {
      const missionId = action.payload;

      return {
        ...state,
        missions: state.missions.map(m =>
          m.id === missionId
            ? { ...m, status: MISSION_STATUS.STARTED, hasStarted: true, startedAt: Date.now() }
            : m
        ),
        activeMissionId: missionId,           // ← نحفظ المهمة النشطة
        // stage يتغير عبر ENTER_MISSION dispatch منفصل لتجنب setState during render
        notifications: [
          ...state.notifications,
          {
            id: Date.now(),
            type: "success",
            message: "The adventure has begun… May your code be swift and your bugs few.",
            createdAt: Date.now(),
            read: false,
            relatedMissionId: missionId,
          },
        ],
        lastEvent: "MISSION_STARTED",
      };
    }

    case ACTIONS.PAY_MISSION: {
      return {
        ...state,
        missions: state.missions.map(m =>
          m.id === action.payload
            ? { ...m, isPaid: true }
            : m
        ),
        notifications: [
          ...state.notifications,
          {
            id: Date.now(),
            type: "success",
            message: "Payment successful. You can now continue the mission.",
            createdAt: Date.now(),
            read: false,
          },
        ],
      };
    }

    case ACTIONS.CANCEL_MISSION: {
      const { missionId, title } = action.payload;
      return {
        ...state,
        missions: state.missions.map(m =>
          m.id === missionId
            ? { ...m, status: MISSION_STATUS.CANCELED }
            : m
        ),
        notifications: [
          ...state.notifications,
          {
            id: Date.now(),
            type: "warning",
            message: `Mission "${title}" has been canceled.`,
            createdAt: Date.now(),
            read: false,
          },
        ],
      };
    }

    case ACTIONS.MARK_MISSION_VISITED: {
      return {
        ...state,
        missions: state.missions.map(m =>
          m.id === action.payload
            ? { ...m, hasVisited: true }
            : m
        ),
      };
    }

    case ACTIONS.COMPLETE_MISSION: {
      const { missionId, isSuccess, xpReward = 250 } = action.payload;

      if (!isSuccess) {
        return {
          ...state,
          missions: state.missions.map(m =>
            m.id === missionId ? { ...m, status: MISSION_STATUS.FAILED } : m
          ),
          notifications: [
            ...state.notifications,
            {
              id: Date.now(),
              type: "warning",
              message: "Unsuccessful attempt... Sharpen your skills and try again later.",
              createdAt: Date.now(),
              read: false,
              relatedMissionId: missionId,
            }
          ],
          lastEvent: "MISSION_FAILED",
        };
      }

      // النجاح → نزيد XP عبر GAIN_XP + نكمل المهمة
      const afterXpState = appReducer(state, {
        type: "GAIN_XP",
        payload: { amount: xpReward }
      });

      return {
        ...afterXpState,
        missions: afterXpState.missions.map(m =>
          m.id === missionId ? { ...m, status: MISSION_STATUS.COMPLETED } : m
        ),
        notifications: [
          ...afterXpState.notifications,
          {
            id: Date.now(),
            type: "success",
            message: "Mission completed successfully! The guild celebrates your achievement.",
            createdAt: Date.now(),
            read: false,
            relatedMissionId: missionId,
          }
        ],
        lastEvent: "MISSION_COMPLETED",
      };
    }
    case ACTIONS.REJECT_MISSION: {  // ← حالة جديدة إذا أردت رفض يدوي/محاكى لاحقاً
      const { missionId, title } = action.payload;
      const randomRejection = rejectionMessages[Math.floor(Math.random() * rejectionMessages.length)];

      return {
        ...state,
        missions: state.missions.map(m =>
          m.id === missionId
            ? { ...m, status: MISSION_STATUS.REJECTED }
            : m
        ),
        notifications: [
          ...state.notifications,
          {
            id: Date.now(),
            type: "warning",
            message: randomRejection,
            createdAt: Date.now(),
            read: false,
            relatedMissionId: missionId,
          },
        ],
        lastEvent: "MISSION_REJECTED",
      };
    }

    case ACTIONS.MARK_NOTIFICATIONS_READ: {
      return {
        ...state,
        notifications: state.notifications.map(n => ({ ...n, read: true })),
        lastEvent: "NOTIFICATIONS_READ",
      };
    }

    case "ADD_NOTIFICATION": {
      return {
        ...state,
        notifications: [
          ...state.notifications,
          action.payload,
        ],
      };
    }

    case "CLEAN_APPROVED_JOBS": {
    const approvedIds = new Set(action.payload);
      return {
        ...state,
        pendingApprovalJobs: state.pendingApprovalJobs.filter(
          job => !approvedIds.has(job.missionId)
        ),
      };
    }

    default:
      return state
  }
}