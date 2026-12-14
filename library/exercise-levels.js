/*
 * ADAM — مستويات التمارين الناقصة (library/exercise-levels.js)
 *
 * التمارين اللي في مكتبة الأساس (exercise-library.js) والدريلات (drills-library.js)
 * وتمارين قوالب التأهيل (rt_) مكانش فيها مستوى، فكانت بتختفي لما العميل يختار
 * مستوى من فلتر المكتبة. الملف ده بيكمّل المستوى بتاعها من غير ما يلمس أي مستوى
 * موجود، ومن غير ما يغيّر أي id أو اسم.
 *
 * 1 = مبتدئ · 2 = متوسط · 3 = متقدم — نفس ترقيم exercises-index.js
 *
 * app.js بيقراه في prepLibEntry وبيحطه بس للتمرين اللي لسه مالوش مستوى،
 * فلو حبيت تغيّر مستوى أي تمرين هنا على طول بيتغيّر في المكتبة.
 */

/* تمارين مكتبة الأساس — exercise-library.js */
const BASE_LEVELS = {
  // صدر
  ex_barbell_bench_press:2, ex_incline_barbell_bench_press:2, ex_dumbbell_bench_press:2, ex_incline_dumbbell_press:2,
  ex_dumbbell_flyes:1, ex_pushup:1, ex_cable_crossover:1, ex_chest_dip:2,
  // ظهر
  ex_deadlift:2, ex_pullup:2, ex_chinup:2, ex_lat_pulldown:1, ex_bent_over_row:2, ex_one_arm_dumbbell_row:1,
  ex_seated_cable_row:1, ex_t_bar_row:2, ex_face_pull:1,
  // كتف
  ex_overhead_barbell_press:2, ex_dumbbell_shoulder_press:2, ex_lateral_raise:1, ex_front_raise:1, ex_rear_delt_fly:1,
  ex_arnold_press:1, ex_upright_row:2, ex_shrugs:1, ex_seated_shoulder_press_machine:1, ex_band_pull_apart:1, ex_band_external_rotation:1,
  // رجل
  ex_barbell_back_squat:2, ex_front_squat:2, ex_leg_press:1, ex_romanian_deadlift:2, ex_leg_curl:1, ex_leg_extension:1,
  ex_walking_lunge:1, ex_bulgarian_split_squat:2, ex_calf_raise:1, ex_standing_calf_raise_machine:1, ex_hip_thrust:2,
  ex_goblet_squat:1, ex_sumo_deadlift:2, ex_glute_bridge:1, ex_kettlebell_swing:2, ex_reverse_lunge:1, ex_step_up:1,
  ex_single_leg_rdl:2, ex_cable_pull_through:1, ex_band_lateral_walk:1, ex_wall_sit:1, ex_bodyweight_squat:1,
  ex_lateral_lunge:1, ex_single_leg_squat:3, ex_nordic_hamstring_curl:3, ex_copenhagen_plank:3, ex_hip_flexor_stretch:1,
  // ذراع
  ex_barbell_curl:1, ex_dumbbell_curl:1, ex_hammer_curl:1, ex_concentration_curl:1, ex_triceps_pushdown:1,
  ex_skull_crusher:2, ex_overhead_triceps_extension:1, ex_close_grip_bench_press:2, ex_preacher_curl:1,
  // كور
  ex_plank:1, ex_crunch:1, ex_hanging_leg_raise:2, ex_russian_twist:1, ex_cable_woodchopper:1, ex_ab_wheel_rollout:2,
  ex_side_plank:1, ex_dead_bug:1, ex_bird_dog:1, ex_superman:1, ex_hollow_body_hold:2,
  // كارديو
  ex_treadmill_running:1, ex_jump_rope:1, ex_rowing_machine:1, ex_stationary_cycling:1, ex_stair_climber:1,
  ex_burpees:2, ex_mountain_climbers:1, ex_battle_ropes:1, ex_interval_running:2, ex_sprint_intervals:2,
  ex_shuttle_run:2, ex_stationary_bike:1, ex_farmers_carry:2,
  // بلايومترك
  ex_box_jump:2, ex_medicine_ball_slam:1,
  // إطالات وحركة
  ex_hamstring_stretch:1, ex_quad_stretch:1, ex_shoulder_stretch:1, ex_cat_cow:1, ex_childs_pose:1,
  ex_ankle_circles:1, ex_leg_swings:1, ex_arm_circles:1, ex_thoracic_rotation:1, ex_calf_stretch:1,
  ex_adductor_stretch:1, ex_neck_stretch:1
};

/* الدريلات — drills-library.js */
const DRILL_LEVELS = {
  // كروس فيت
  dr_thruster:2, dr_wall_ball:2, dr_box_jump:2, dr_burpee:2, dr_double_under:2, dr_toes_to_bar:3,
  dr_kb_swing:2, dr_devil_press:3, dr_pistol_squat:3, dr_hspu:3, dr_ring_row:1, dr_man_maker:3,
  // هايروكس
  dr_hyrox_ski:1, dr_hyrox_sled_push:2, dr_hyrox_sled_pull:2, dr_hyrox_burpee_bj:2, dr_hyrox_row:1,
  dr_hyrox_farmers:2, dr_hyrox_lunges:2, dr_hyrox_wallballs:2, dr_hyrox_run:1,
  // دريلات ملاعب
  dr_cone_5_10_5:2, dr_cone_t_drill:2, dr_cone_box:2, dr_cone_zigzag:1, dr_discs_react:1, dr_discs_shuttle:1,
  dr_hurdle_hops:2, dr_hurdle_lateral:2, dr_hurdle_walkover:1, dr_ladder_icky:1, dr_ladder_lateral:1,
  dr_shuttle_run:2, dr_sprint_accel:2, dr_parachute_sprint:2,
  // تكييف
  dr_assault_bike_intervals:2, dr_rower_intervals:2, dr_battle_ropes:1, dr_tabata:1, dr_emom:2, dr_fartlek:1,
  dr_tempo_run:2, dr_sled_drag:2, dr_wall_ball_conditioning:2, dr_farmers_carry_cond:2, dr_jump_rope_intervals:1,
  dr_stair_intervals:2,
  // جري وألعاب قوى
  dr_trk_a_skip:2, dr_trk_b_skip:2, dr_trk_c_skip:2, dr_trk_high_knees:1, dr_trk_butt_kicks:1,
  dr_trk_straight_leg_bound:2, dr_trk_wicket_run:2, dr_trk_stride:1, dr_trk_flying_30:3, dr_trk_block_start:2,
  dr_trk_hill_sprint:2, dr_trk_sprint_30:2, dr_trk_sprint_60:2, dr_trk_rep_150:2, dr_trk_rep_200:2,
  dr_trk_rep_300:2, dr_trk_rep_400:2, dr_trk_rep_800:2, dr_trk_rep_1000:2, dr_trk_tempo_100:2,
  dr_trk_tempo_200:2, dr_trk_easy_run:1, dr_trk_long_run:1, dr_trk_threshold_run:2, dr_trk_hurdle_trail:2,
  dr_trk_hurdle_lead:2, dr_trk_hurdle_3step:2, dr_trk_baton_exchange:2, dr_trk_long_jump_approach:2,
  dr_trk_triple_jump_hops:3, dr_trk_high_jump_curve:2, dr_trk_shot_put_glide:2, dr_trk_javelin_crossover:2,
  dr_trk_med_ball_throws:2, dr_trk_sled_sprint:2
};

/* تمارين قوالب التأهيل — rehab-templates.js و library/rehab-extra.js (id = rt_...) */
const REHAB_LEVELS = {
  rt_pendulum_swings:1, rt_wall_slides:1, rt_scapular_retraction:1, rt_band_external_rotation:1,
  rt_band_internal_rotation:1, rt_band_pull_apart:1, rt_light_lateral_raise:1, rt_band_row:1,
  rt_front_raise_limited_range:1, rt_progressive_shoulder_press:2, rt_lat_pulldown:1, rt_overhead_carry_hold:2,
  rt_assisted_stick_stretch:1, rt_wall_finger_walk:1, rt_cross_body_stretch:1, rt_stick_external_rotation:1,
  rt_light_shoulder_press:1,
  rt_chin_tuck:1, rt_gentle_neck_rotation:1, rt_upper_trap_stretch:1, rt_chin_tuck_hold:1,
  rt_levator_scapulae_stretch:1, rt_isometric_neck_resistance:1, rt_daily_mobility_routine:1,
  rt_upper_back_strengthening:2,
  rt_pelvic_tilt:1, rt_knee_to_chest:1, rt_cat_cow:1, rt_light_walking:1, rt_bird_dog:1, rt_glute_bridge:1,
  rt_side_plank_from_knees:1, rt_bodyweight_squat:1, rt_hip_hinge_with_dowel:1, rt_suitcase_carry:2,
  rt_progressive_deadlift:2, rt_loaded_squat:2, rt_farmer_s_carry:2,
  rt_isometric_grip_hold:1, rt_wrist_extensor_stretch:1, rt_wrist_extension_hold:1, rt_ball_squeeze:1,
  rt_slow_eccentric_wrist_extension:1, rt_dumbbell_forearm_rotation:1, rt_progressive_grip_work:2,
  rt_dumbbell_row:1,
  rt_elevation:1, rt_finger_movement:1, rt_wrist_flexion_extension:1, rt_forearm_rotation:1,
  rt_light_wrist_curl:1, rt_plank_on_hands:1, rt_wall_push_up:1,
  rt_isometric_hip_abduction:1, rt_clamshell:1, rt_side_lying_hip_abduction:1, rt_band_lateral_walk:1,
  rt_step_up:2, rt_partial_single_leg_squat:2, rt_lunge:1, rt_single_leg_rdl:2,
  rt_quad_set:1, rt_straight_leg_raise:1, rt_wall_sit_shallow:1, rt_partial_squat:1, rt_low_step_up:1,
  rt_step_down:1, rt_split_squat:1, rt_light_leg_press:1, rt_full_squat:2, rt_light_jumping:2,
  rt_graded_running:2,
  rt_wall_sit_hold:2, rt_isometric_knee_extension:1, rt_slow_tempo_squat:2, rt_slow_leg_press:2,
  rt_bulgarian_split_squat:2, rt_box_jump:3, rt_pogo_hops:2, rt_change_of_direction_hops:3,
  rt_sport_specific_drills:3,
  rt_ankle_pumps:1, rt_stationary_bike:1, rt_hop_testing:3, rt_cutting_drills:3, rt_progressive_running:2,
  rt_heel_slide:1, rt_light_hamstring_isometric:1, rt_single_leg_glute_bridge:1, rt_band_hamstring_curl:1,
  rt_nordic_hamstring_curl:3, rt_romanian_deadlift:2, rt_hamstring_extender:2, rt_graded_speed_running:2,
  rt_acceleration_drills:2,
  rt_ankle_alphabet:1, rt_wall_calf_stretch:1, rt_knee_to_wall_mobilisation:1, rt_band_inversion_eversion:1,
  rt_single_leg_stand:1, rt_calf_raise:1, rt_balance_on_cushion:1, rt_single_leg_hop:2, rt_zig_zag_running:2,
  rt_calf_raise_hold:1, rt_slow_calf_raise:1, rt_bent_knee_calf_raise:1, rt_light_skipping:2,
  rt_loaded_calf_raise:2,
  rt_ball_roll_under_foot:1, rt_plantar_fascia_stretch:1, rt_calf_stretch:1, rt_short_foot_exercise:1,
  rt_towel_curl:1, rt_calf_raise_with_towel_under_toes:1,
  rt_ball_squeeze_between_knees:1, rt_side_lying_hip_adduction:1, rt_copenhagen_plank_short_lever:2,
  rt_full_copenhagen_plank:3, rt_lateral_lunge:1, rt_graded_kicking:2,
  rt_seated_calf_raise:1, rt_standing_calf_raise:1,
  rt_pain_free_range_of_motion:1, rt_quad_isometric_sets:1, rt_mini_squat:1, rt_progressive_full_squat:2,
  rt_step_up_down:1,
  rt_foam_rolling_shin_calf:1, rt_toe_raises:1, rt_heel_walking:1, rt_run_walk_intervals:1,
  rt_progressive_continuous_running:2,
  rt_gentle_knee_flexion_pain_free_range:1, rt_light_stationary_lunge:1, rt_short_acceleration_drills:2,
  rt_pelvic_tilts:1, rt_gentle_glute_bridge:1, rt_light_single_leg_squat:2,
  rt_isometric_elbow_flexion_elbow_at_the_side:1, rt_isometric_supination_hold:1, rt_scapular_setting:1,
  rt_isometric_external_rotation_against_a_wall:1, rt_slow_light_dumbbell_curl_3_4_s_lowering:1,
  rt_hammer_curl:1, rt_band_face_pull:1, rt_incline_dumbbell_curl_moderate_load:2,
  rt_light_to_moderate_dumbbell_overhead_press:2, rt_one_arm_dumbbell_row:1,
  rt_assisted_pull_up_or_lat_pulldown:1, rt_medicine_ball_wall_throw:2,
  rt_isometric_external_rotation_against_wall:1, rt_isometric_internal_rotation_against_wall:1,
  rt_serratus_punch:1, rt_wall_weight_shifts:1, rt_band_external_rotation_at_90_abduction:2,
  rt_push_up_plus_from_knees:1, rt_prone_y_and_t_raises:1, rt_rhythmic_stabilisation:2,
  rt_medicine_ball_wall_throws:2, rt_dumbbell_shoulder_press:2, rt_full_push_up:2,
  rt_elbow_and_wrist_flexion_extension:1, rt_assisted_stick_elevation:1, rt_isometric_external_rotation:1,
  rt_scaption_raise:1, rt_progressive_full_push_up:2,
  rt_isometric_abduction_against_wall:1, rt_side_lying_external_rotation:1, rt_prone_horizontal_abduction:1,
  rt_overhead_hold:2,
  rt_isometric_wrist_flexion:1, rt_isometric_forearm_pronation:1, rt_gentle_finger_and_wrist_mobility:1,
  rt_dumbbell_wrist_curl_with_slow_lowering:1, rt_hammer_pronation_supination:1, rt_heavier_wrist_curl:2,
  rt_light_medicine_ball_throw:2, rt_sport_or_work_specific_drills:2, rt_maintenance_wrist_curl:1,
  rt_tendon_gliding_sequence:1, rt_gentle_median_nerve_slider:1, rt_wrist_flexion_extension_in_comfortable_range:1,
  rt_light_ball_squeeze:1, rt_pinch_strengthening_with_putty:1, rt_finger_extension_against_band:1,
  rt_light_dumbbell_wrist_flexion_extension:1, rt_light_neutral_grip_carry:2, rt_work_micro_break_routine:1,
  rt_isometric_thumb_extension:1, rt_gentle_thumb_active_range:1, rt_band_thumb_extension:1,
  rt_band_thumb_abduction:1, rt_light_dumbbell_radial_deviation:1, rt_putty_pinch:1,
  rt_dumbbell_wrist_flexion_extension:1, rt_lifting_and_holding_technique_practice:1,
  rt_thoracic_extension_over_foam_roller:1, rt_side_lying_open_book:1, rt_wall_angels:1,
  rt_quadruped_thoracic_rotation:1, rt_daily_desk_mobility_routine:1,
  rt_prone_lying_progressing_to_prone_on_elbows_if_easing:1, rt_gentle_sciatic_nerve_slider:1,
  rt_sit_to_stand:1, rt_progressive_elevated_deadlift:2, rt_goblet_squat:2, rt_brisk_walking_or_cycling:1,
  rt_craniocervical_flexion_gentle_nod:1, rt_towel_assisted_upper_cervical_rotation_once_taught_by_clinician:1,
  rt_supine_head_lift_with_chin_tuck:1, rt_sitting_break_routine:1,
  rt_walking_or_stationary_bike:1, rt_loaded_box_squat:2, rt_supported_split_squat:1,
  rt_light_romanian_deadlift:2, rt_higher_step_up:2, rt_single_leg_balance_with_arm_reaches:1,
  rt_box_squat:1, rt_low_step_down:1,
  rt_dead_bug:1, rt_quadruped_rocking_within_comfortable_range:1, rt_side_plank:2,
  rt_goblet_squat_to_comfortable_depth:2, rt_high_step_up:2,
  rt_stationary_bike_or_swimming:1, rt_slightly_increased_step_rate:1, rt_short_downhill_repeats:2,
  rt_walking_lunge:1,
  rt_band_eversion:1, rt_star_excursion_reach:2, rt_single_leg_calf_raise:1, rt_heavier_band_eversion:1,
  rt_single_leg_lateral_hop:3, rt_single_leg_drop_landing_from_low_box:3, rt_figure_of_eight_hops:3,
  rt_single_leg_balance_with_ball_catch:2,
  rt_isometric_bridge_hold_on_heels:1, rt_prone_isometric_knee_flexion:1, rt_single_leg_bridge:2,
  rt_hamstring_slider_curl:3, rt_partial_range_romanian_deadlift:2, rt_assisted_nordic_hamstring_curl:2,
  rt_short_hill_repeats:2,
  rt_standing_weight_shifts_as_permitted:1, rt_double_leg_calf_raise:1, rt_four_way_band_ankle_strengthening:1,
  rt_supported_single_leg_stand:1, rt_double_leg_pogo_hops:2
};

export const EXERCISE_LEVELS = Object.assign({}, BASE_LEVELS, DRILL_LEVELS, REHAB_LEVELS);

/*
 * المفاتيح اللي التطبيق بيولّدها فعلاً: normaliseName في app.js بتشيل الـs من أي
 * كلمة أطول من ٣ حروف، فمفتاح القالب بيتولد مفرد (rt_wall_slide) مش جمع
 * (rt_wall_slides). بنضيف الصيغة اللي التطبيق بيدوّر بيها ونسيب الأصلية مكانها،
 * فمفيش مفتاح بيتكسر.
 */
(function () {
  var appKey = function (id) {
    return String(id).split('_').map(function (w) {
      return (w.length > 3 && w.slice(-1) === 's') ? w.slice(0, -1) : w;
    }).join('_');
  };
  Object.keys(EXERCISE_LEVELS).forEach(function (id) {
    var k = appKey(id);
    if (k !== id && EXERCISE_LEVELS[k] === undefined) EXERCISE_LEVELS[k] = EXERCISE_LEVELS[id];
  });
})();
