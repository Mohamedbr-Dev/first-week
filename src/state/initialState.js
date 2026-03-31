

export const MISSION_STATUS = {
  PENDING:   "pending",     // طلب مرسل – في انتظار الموافقة
  APPROVED:  "approved",    // تمت الموافقة – جاهزة للدفع والبدء
  STARTED:   "started",     // بدأ المستخدم المهمة (ضغط ابدأ أو استكمال)
  PAID:      "paid",        // تم الدفع (يمكن دمجها مع STARTED إذا أردت)
  COMPLETED: "completed",
  CANCELED:  "canceled",
  FAILED:    "failed",
  REJECTED:  "rejected",    // تم رفض الطلب – لا يمكن المتابعة
  EXPIRED : "expired",    // انتهت صلاحية المهمة – لا يمكن المتابعة
};


export const initialState = {
  stage: "VISITOR",
  visitor: null,
  quizResult: null,
  adventurer: null,
  lastEvent: null,
  

  // missions part
  missions: [],
  notifications: [],
  activeMission: null,
  activeMissionId: null,
  pendingApprovalJobs: [],
};

export const ACTIONS = {
  REGISTER_VISITOR:    "REGISTER_VISITOR",
  SUBMIT_QUIZ:         "SUBMIT_QUIZ",
  REQUEST_MISSION:     "REQUEST_MISSION",
  APPROVE_MISSION:     "APPROVE_MISSION",
  START_MISSION:       "START_MISSION",
  PAY_MISSION:         "PAY_MISSION",
  CANCEL_MISSION:      "CANCEL_MISSION",
  MARK_MISSION_VISITED:"MARK_MISSION_VISITED",
  MARK_NOTIFICATIONS_READ: "MARK_NOTIFICATIONS_READ",
  REJECT_MISSION: "REJECT_MISSION",
  COMPLETE_MISSION:  "COMPLETE_MISSION",
  ADD_NOTIFICATION: "ADD_NOTIFICATION",
};