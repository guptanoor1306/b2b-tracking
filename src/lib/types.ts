export type Role = 'Super Admin' | 'Member' | 'Channel Admin' | 'Channel Team' | 'Agency' | 'Zerodha Viewer' | 'External Client Admin'
export type ChannelMemberRole = 'Channel Admin' | 'Channel Team' | 'Agency' | 'Zerodha Viewer' | 'External Client Admin' | 'Channel Super Admin'

export type ReelTimestampPair = { start: string; end: string }

export type ChannelMember = Profile & {
  channel_role: ChannelMemberRole
}
export type StatusHealth = 'On track' | 'At risk' | 'Delayed' | 'On hold' | 'Delivered'
export type Priority = 'Low' | 'Medium' | 'High'

export type Profile = {
  id: string
  name: string
  email: string
  role: Role
  organization: string | null
  avatar_url?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type Agency = {
  id: string
  name: string
  is_active: boolean
  created_at: string
}

export type Editor = {
  id: string
  name: string
  email: string | null
  agency_id: string | null
  is_active: boolean
  created_at: string
  agency?: Agency
}

export type Project = {
  id: string
  content_id: string
  channel: string
  ip: string
  content_type: string
  title: string
  current_stage: string
  status_health: StatusHealth
  received_date: string | null
  picked_up_date: string | null
  delivered_date: string | null
  target_delivery_date: string | null
  level_of_video: string | null
  video_language: string | null
  editor: string | null
  editor_id: string | null
  editor_2_id: string | null
  designer_id: string | null
  designer_2_id: string | null
  sound_designer_id: string | null
  writer_id: string | null
  external_team_member_id: string | null
  qc_reviewer_id: string | null
  uses_teleprompter: boolean | null
  is_on_hold?: boolean
  on_hold_since: string | null
  department: string | null
  graphic_designer_id: string | null
  stage_assignee_id: string | null
  assigned_agency_id: string | null
  internal_owner_id: string | null
  assets_link: string | null
  automated_qc_screenshot_path?: string | null
  script_link: string | null
  screen_captures_link: string | null
  audio_link: string | null
  drive_link: string | null
  reel_timestamps: ReelTimestampPair[] | null
  final_file_link: string | null
  thumbnail_copy: string | null
  title_copy: string | null
  thumbnail_file_link: string | null
  priority: Priority
  blocker: string | null
  next_action: string | null
  next_action_due_date: string | null
  notes: string | null
  is_external_visible: boolean
  created_by: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  last_status_update_at: string
  request_status?: 'pending' | 'approved' | 'declined' | 'resubmitted' | null
  agency?: Agency | null
  owner?: Profile | null
  graphic_designer?: Profile | null
  stage_assignee?: Profile | null
  editor_profile?: Profile | null
  editor_2_profile?: Profile | null
  designer?: Profile | null
  designer_2?: Profile | null
  sound_designer?: Profile | null
  writer?: Profile | null
  external_team_member?: Profile | null
  creator?: Profile | null
  qc_reviewer?: Profile | null
  updater?: Profile | null
}

export type StageHistory = {
  id: string
  project_id: string
  old_stage: string | null
  new_stage: string
  changed_by: string | null
  assignee_id: string | null
  changed_at: string
  note: string | null
  is_hold_event: boolean
  changer?: Profile | null
  assignee?: Profile | null
}

export type ActivityLog = {
  id: string
  project_id: string
  action_type: string
  field_changed: string | null
  old_value: string | null
  new_value: string | null
  updated_by: string | null
  updated_at: string
  updater?: Profile | null
}

export type RpCut = {
  id: string
  project_id: string
  sort_order: number
  timestamps: string | null
  thumbnail: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export type HoldPeriod = {
  id: string
  project_id: string
  started_at: string
  ended_at: string | null
  started_by: string | null
  ended_by: string | null
  note: string | null
}

/** LA Social: SLA clock for the current stage (Start → move to next stage). */
export type StageWorkSession = {
  id: string
  project_id: string
  stage_name: string
  started_at: string
  ended_at: string | null
  started_by: string | null
  ended_by: string | null
}

export type SettingsActivityLog = {
  id: string
  action_type: string
  field_changed: string | null
  old_value: string | null
  new_value: string | null
  updated_by: string | null
  updated_at: string
  updater?: Profile | null
}

export type QcReviewFeedbackItem = {
  id: string
  submission_id: string
  comment: string
  sort_order: number
  created_at: string
}

export type QcReviewSubmission = {
  id: string
  project_id: string
  submitted_by: string | null
  submitted_at: string
  is_good_to_go: boolean
  items?: QcReviewFeedbackItem[]
  submitter?: Profile | null
}

export type ClientReviewFeedbackItem = {
  id: string
  submission_id: string
  comment: string
  sort_order: number
  created_at: string
}

export type ClientReviewSubmission = {
  id: string
  project_id: string
  review_stage: string
  submitted_by: string | null
  submitted_at: string
  intro_timeline?: string | null
  items?: ClientReviewFeedbackItem[]
  submitter?: Profile | null
}

export type Comment = {
  id: string
  project_id: string
  comment: string
  parent_id: string | null
  kind?: 'general' | 'decline' | string | null
  created_by: string | null
  created_at: string
  author?: Profile | null
}

export type DashboardStats = {
  totalActive: number
  deliveredThisMonth: number
  onHold: number
  delayed: number
  atRisk: number
  pendingAgencyAction: number
  pendingInternalAction: number
}
