import './features/a11y.js?v=1';
import './features/reminder-screen.js?v=1';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { loadReviews } from './features/review-privacy.js?v=1';
import { syncClientCounts } from './features/provider-stats.js?v=1';
import { initializeAppCheck, ReCaptchaEnterpriseProvider, getToken as getAppCheckToken } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-check.js';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut, sendEmailVerification, sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signInWithCredential } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { initializeFirestore, getFirestore, limitToLast, getCountFromServer, doc, getDocFromServer, setDoc as fbSetDoc, addDoc as fbAddDoc, updateDoc as fbUpdateDoc, deleteDoc as fbDeleteDoc, deleteField, arrayUnion, arrayRemove, collection, getDocs, onSnapshot, query, where, orderBy, limit, runTransaction, writeBatch, increment } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getDoc } from './features/db-read.js?v=1';
import { firebaseConfig, COACH_EMAIL } from './firebase-config.js';
import { REHAB_TEMPLATES as BASE_REHAB_TEMPLATES } from './rehab-templates.js';
import { FOOD_LIBRARY as BASE_FOOD_LIBRARY, FOOD_CATEGORIES, FOOD_UNITS, FOOD_SERVINGS as BASE_FOOD_SERVINGS, CAT_PORTIONS } from './food-library.js';
import { NUTRITION_PROGRAMS as BASE_NUTRITION_PROGRAMS } from './nutrition-programs.js';
import { MODALITIES as BASE_MODALITIES, MODALITY_PROTOCOLS as BASE_MODALITY_PROTOCOLS } from './modalities-library.js';
import { HEALTH_CONDITIONS, CONDITION_ORDER, PREGNANCY, POSTPARTUM, CYCLE_PHASES, CYCLE_ORDER, CYCLE_RED_FLAGS } from './health-conditions.js?v=4';
import { intakeBits } from './client-intake.js?v=7';
import { companyCategoryName, safeHttps } from './company-store.js?v=29';
import { SUPPLEMENT_LIBRARY as BASE_SUPPLEMENT_LIBRARY, SUPPLEMENT_CATEGORIES, EVIDENCE_GRADES } from './supplement-library.js';
import { SPORTS, SPORT_GROUPS, SPORT_METRICS, METRIC_FIELDS, SPORT_TEMPLATES as BASE_SPORT_TEMPLATES } from './sports.js';
import { SPECIALTIES, specialtyName, specialtyIconSvg, MED_CATEGORIES, MED_REVIEW, DEFAULT_RED_FLAGS, SESSION_TYPES, BOOKING_STATUS, specialtyClears } from './providers.js';
import { MED_LIBRARY_SEED as BASE_MED_LIBRARY_SEED } from './med-library-seed.js';
import { EXERCISE_LIBRARY as BASE_EXERCISES } from './exercise-library.js';
import { JOINTS as INJURY_JOINTS } from './injury-map/injury-map-data.js?v=1';
import { DRILLS_LIBRARY, DRILL_CATEGORIES, DRILL_EQUIPMENT } from './drills-library.js';
/*
 * الإضافات الجديدة — كل مكتبة ليها ملف "extra" جنب الأصلي، والأصلي
 * زي ما هو من غير أي تعديل. بنجمعهم هنا مرة واحدة وباقي الكود بيشتغل
 * على الأسماء القديمة نفسها
 */
import { SPORT_TEMPLATES_EXTRA } from './library/templates-extra.js';
import { REHAB_TEMPLATES_EXTRA } from './library/rehab-extra.js';
import { FOOD_LIBRARY_EXTRA, FOOD_SERVINGS_EXTRA } from './library/food-extra.js';
import { foodArt, foodDetails, foodPhoto } from './food-art.js?v=3';
import { NUTRITION_PROGRAMS_EXTRA } from './library/programs-extra.js';
import { SUPPLEMENT_LIBRARY_EXTRA } from './library/supplements-extra.js';
import { MED_LIBRARY_SEED_EXTRA } from './library/med-extra.js';
import { EXERCISE_LEVELS } from './library/exercise-levels.js';
import { MODALITIES_EXTRA, MODALITY_PROTOCOLS_EXTRA } from './library/modalities-extra.js';
import { MODALITY_VALUES_EN } from './library/modalities-en.js';
/* برامج لكل رياضة لوحدها (مراحل الموسم) + أنواع التدريب + جلسات دريلز */
import { SPORT_TEMPLATES_SPORTS_A } from './library/templates-sports-a.js';
import { SPORT_TEMPLATES_SPORTS_B } from './library/templates-sports-b.js';
/* برامج تغذية حسب الهدف والرياضة والحالة */
import { NUTRITION_PROGRAMS_SPORTS } from './library/programs-sports.js';
/* مقالات مسودة من اقتراحات موظف التطوير — لازم مراجعة طبيب قبل ما تتنشر */
import { MED_LIBRARY_RD, TEMPLATES_MED_RD } from './library/med-rd.js';
/* رسومات التمارين اللي كانت ناقصة (tools/mannequin.js) */
import { MEDIA_EXTRA } from './library/media-extra.js';
import { EXERCISE_WEBP } from './library/exercise-webp.js?v=4';
import { EXTRA_EXERCISES } from './library/exercise-extras.js';
import { fushaAlt } from './library/ar-fusha.js';
import { STICKERS, stickerSvg, EMOJI_GROUPS } from './library/chat-stickers.js';
import { SWIM_PRESETS, RUN_PRESETS, TIMED_PRESETS } from './library/plan-presets.js';
import { PLAN_COMPONENTS, PLAN_PERIOD_TYPES, PLAN_WEEK_TYPES, PLAN_LOAD_LEVELS, PLAN_ITEM_KINDS, PLAN_BASES, PLAN_REST_TYPES, PLAN_WOD_FORMATS, PLAN_STROKES, TRACK_DISTANCES, SWIM_DISTANCES } from './library/plan-defs.js';
import { TEST_CATEGORIES, TEST_RATINGS, TEST_UNITS, EQUIP_CATEGORIES, TACTIC_KINDS, RULE_SECTIONS } from './library/hub-defs.js';
/* سجل جلسات التمرين ومؤقت الجلسة (من v6) */
import { makeSession, appendSession, patchSession, formatClock, muscleKey as sessMuscleKey, weekVolume as sessWeekVolume, exerciseVolume as sessExVolume, topWeight as sessTopWeight, appMuscleKey as sessAppMuscleKey } from './adam-progress.js?v=2';
/* قواميس الترجمة (app.js بيستوردها، ومفيش ملف منها بيستورد من app.js) */
import { AR } from './i18n/ar.js?v=64';
import { EN } from './i18n/en.js?v=59';
import { MUSCLES, MUSCLE_NAMES, EQUIPMENT } from './i18n/body-terms.js?v=2';
import { initDrive, driveUpload, driveFilesBox, injuryFilesPicker, consultFilesPicker } from './features/drive.js?v=1';
import { initTour, tourMaybe } from './features/tour.js?v=2';
import { glyph, glyphKey, glyphEl, glyphChip, glyphImage, hydrateGlyphs, CHAL_GLYPHS, REWARD_GLYPHS, renderGlyphPick } from './features/glyphs.js?v=2';
import { initStory, wireStoryCard, storyCardPaint, storyClose } from './features/story.js?v=4';
import { initRestTimer, sayCue, startRestTimer, stopRestTimer } from './features/rest-timer.js?v=3';
import { dropUndefined, dateStamp, todayStamp, SECTION_KEYS, MEAL_KEYS, makeExercise, parseNum, exerciseVolume, normaliseName, blankSections, normalizeDay, MAX_DAY_SESSIONS, normalizeTplTag, normalizeSession, emptyWeek, normalizeWeek, dayCount, emptyRehab, normalizeRehab, lastDates, daysAgo, adherenceFor, blankMeals, normalizeNutritionDay, emptyNutrition, normalizeNutrition, itemMacros, mealTotals, dayTotals, nutritionDayCount, nutritionHasContent, PHONE_COUNTRY_CODES, PHONE_RULES, PHONE_RULE_DEFAULT, validatePhone, splitStoredPhone, blankHealth, PH_MANUAL, physioBlank, phNum, phClip, normalizePhysio, planFromTemplate, planEmpty, planNewWeek, planWeeksFlat, planAddDays, planLocate, planNormalizeGroups, planToTemplate } from './features/shapes.js?v=3';
import { BODY_PARTS, ADMIN_TAB_SHORT, COACH_TILES, EXERCISE_IMAGE_ALIASES, APPBAR_ITEMS, CLIENT_TILES, TEMPLATE_LIB_ALIAS, SQ_TEST_TEMPLATES, BW_MUSCLES, BW_SPORTS, BW_TOOLS, ENG_LEVELS, ENG_BADGES, CHAL_TEMPLATES, REWARD_SEEDS } from './features/lists.js?v=5';
import { SECTION_ICON_SVG_PATHS, MEAL_ICON_SVG_PATHS, SPORT_GROUP_STYLE, ADMIN_SECTION_ICONS, CATEGORY_ICON_PATHS, UI_ICONS, ONB_ART, ringArcMarkup, specBackdrop, teamFigureSvg, bodyTypeArt, SOURCE_ICONS, starIconSvg, starPickerMarkup, ENG_RINGS, engRingsSvg } from './features/art.js?v=4';
import { initLoad, showLoad, loadAskBox, mirrorSquadLog, followUp, followUpEl } from './features/load.js?v=7';
import { offlineCacheSettings, initOffline, track, preferLocalWrite, confirmSignOut } from './features/offline.js?v=5';
import { initMyLibrary, fillMyLibSelects, libCacheGet, libCacheSet, libCacheDrop, renderMyLib } from './features/my-library.js?v=5';
import { initComplaints, complaintsScreen, COMPLAINT_STATUSES, cmpType, complaintTypeLabel, complaintStatusLabel, setComplaintType, openComplaintsScreen, loadClientComplaints } from './features/complaints.js?v=5';
import { initTeamRatings, loadTeamView } from './features/team-ratings.js?v=7';
import { initClientPrint, openClientPrint } from './features/client-print.js?v=3';
import { initDirectory, openDirectoryRequest, dirHashId, openDirectoryAdmin } from './features/directory.js?v=4';
import { initExploreReal } from './features/explore-real.js?v=4';
import { initDevices, modalityName, modalityById, renderModalityBox, showRehab } from './features/devices.js?v=4';
import { initSquadReports, sqLogStatus, renderSquadReports } from './features/squad-reports.js?v=5';
import { sqWriteLog, SQ_PRIVATE } from './features/squad-private.js?v=1';
import { initSquadScore, renderSquadScore } from './features/squad-score.js?v=4';
import { initSquadGroups, sqL, sqGroups, sqPlanViewers, sqCanSeeProgram, renderSquadGroups, renderSquadSeason } from './features/squad-groups.js?v=4';
import { initChallengesAdmin, loadChalAdmin, giveBonus } from './features/challenges-admin.js?v=8';
import { initPlanPrint, openPlanPrint, planUsage, planNewSessionKey, planPaintChart, renderPlanPeriods, planWeekdayIndex } from './features/plan-print.js?v=5';
import { initComplaintsAdmin, loadAdminComplaints, renderClientTiles, runModeLoader } from './features/complaints-admin.js?v=6';
import { initSpecPages, currentWelcomePillar, renderSpecPages, showSpecPage, renderWelcomePillarDetail } from './features/spec-pages.js?v=2';
import { initLanding, renderHeroBand, renderHeroSlide, setOrbitToProviders, renderTeamStrip } from './features/landing.js?v=6';
import { initSlots, slotWhenText, mapLinkEl, fetchOpenSlotsFor, myBookedSessionsEl, openSlotsEl } from './features/slots.js?v=2';
import { initAdherence, filterMyClients, adhRows, renderAdherence } from './features/adherence.js?v=10';
import { initProgressSummary, pgFmtKg, renderProgressSummary } from './features/progress-summary.js?v=5';
import { initAdminInbox, loadStoriesAdmin, loadLeadsAdmin, loadProviderApplicationsAdmin } from './features/admin-inbox.js?v=6';
import { initShareCard, engShare } from './features/share-card.js?v=8';
import { initBuilderView } from './features/builder-view.js?v=4';
import { initClientFile, openClientFile, fillClientFile, leaveClientFile } from './features/client-file.js?v=4';
import { initProServices, servicesEl } from './features/pro-services.js?v=1';
import { initRewardsAdmin, loadRewardsAdmin, approveRedemption } from './features/rewards-admin.js?v=7';
import { stateText } from './features/state-screens.js?v=2';
import { bindProfile, runProfile1, runProfile2, runProfile3, runProfile4, cpName, cpWeight, cpHeight, cpSport, cpActivity, cpGoal, cpDobDay, cpDobMonth, cpDobYear, cpTrainingDays, cpSleepQuality, cpSleepTime, cpWakeTime, cpMealsPerDay, cpFirstMealTime, cpLastMealTime, cpMessage, cpPickedImage, fillClientProfileSelects, applyOnboardingMode, obBackBtn, cpAiOn, providerSpecialties, specialtiesHaveFlag, providerPendingSpecialties, approvedScopes, libraryLabel, libraryOpenFor, libraryOpen, guardLibrary, applyLibraryLock, fillSpecialtyCheckboxes, readSpecialtyCheckboxes, setSpecialtyLabel, specialtyListName, renderSpecialtyChips } from './features/profile.js?v=8';
import { bindNav, runNav, navRecord, navCanGoBack, navBack, hideBootSplash, showRouteLoading, hideRouteLoading, closeAdamPlusPanel, problemText, companyHomeScreen, LOGOUT_ON_SCREENS, closeSessionOverlays } from './features/nav.js?v=1';
import { inbodyChart } from './features/dc-progress.js?v=1';
import { classCount } from './features/private-data.js?v=2';
import { renderClassesView, classView } from './features/dc-classes.js?v=2';
import { createPrivateData } from './features/private-data.js?v=2';
import { bindAuthAccount, runAuthAccount1, runAuthAccount2, runAuthAccount3, runAuthAccount4, runAuthAccount5, daySessions, hasManySessions, sessionKeyPrefix, sessionLabel, dayHasPlan, rehabHasContent, trialDaysLeft, isTrialExpired, renderTrialBanner, paintTrialBannerFor, googleSignIn, delAccountButton, wipeOwnAccount, accountPauseDialog, accountPauseConfirm, accountPauseCancel, accountPauseStatus, accountPauseResume, accountPauseResumeStatus, addFig, adamEmptyArt, adamFigure, showEmptyArt, hideEmptyArt, showLoadError, readWithRetry, withReadTimeout, appleSignIn } from './features/auth-account.js?v=12';
import { bindCoachHome, runCoachHome1, runCoachHome2, runCoachHome3, runCoachHome4, clientsList, clientsAdminBox, clientsSearch, openMyProfileBtn, openBookingsBtn, openAdminPanelBtn, CLIENTS_PAGE, paintClientsList, isFullCoachRole, providerTakesBookings, showAdminSection, renderAdminTabs, renderCoachTiles, teamInviteRead, teamInviteClear, teamInviteStyle, teamInvitePaint, teamInviteOverlayBusy } from './features/coach-home.js?v=66';
import { bindMediaPreview, runMediaPreview, addShot, openPreview, thumbSrc, libraryEntryById, exerciseDisplayName, coachExerciseItem } from './features/media-preview.js?v=5';
import { bindCoachProgram, runCoachProgram1, runCoachProgram2, runCoachProgram3, runCoachProgram4, runCoachProgram5, runCoachProgram6, runCoachProgram7, fillCoachMuscleSelect, trainingPanel, rehabPanel, injuriesPanel, tabRehab, tabInjuries, tabConsult, consultNoteDocId, consultDateText, consultRequestCard, renderCoachConsultRequests, refreshConsultBadge, loadCoachConsultNotes, applyCoachScopeTabs, dialRadius, renderDial, coachDialCounts, saveCurrentDay, clientScheduleForDay, scheduleSessionText, fillSectionPicker, showCoachDay, docTooBig, rehabBodyPart, rehabInjury, rehabAbout, rehabCurrent, rehabPhases, templatePick, fillTemplatePicker, setReportedInjury, updateTemplatePhotoPreview, applyTemplate, fillBodyParts, readRehabFields, fillPhasePickers } from './features/coach-program.js?v=12';
import { bindTemplates, runTemplates1, runTemplates2, runTemplates3, runTemplates4, runTemplates5, runTemplates6, runTemplates7, rehabPhotosLoad, renderRehabPhotos, addToTarget, sportTemplatePick, templateSectionsForSport, myTemplateMessage, deleteMyTemplateBtn, templateTitle, isMyTemplate, templateById, fillSportTemplatePicker, ensureLibraryImagesLoaded, libraryImageFor, pickLibraryImage, remoteLibraryId, readRemoteLibraryCache, writeRemoteLibraryCache } from './features/templates.js?v=5';
import { bindCatalog, runCatalog1, runCatalog2, runCatalog3, runCatalog4, runCatalog5, runCatalog6, UNIFIED_LIBRARY_URL, unifiedToLib, buildUnifiedIdMap, loadCautionIndex, linkUnifiedRehab, applyUnifiedCautions, loadLibrary, sportGroupPhotoUrl, sportPhotoUrl, photoTag, adamImgEl, renderMuscleStrip, renderEquipStrip, categoryIconSvg, resetLibPage, renderLibrary, renderMoreBtn, compressImage, clientRehabPanel, clientHomePanel, homeTiles, ctabConsult, ensureClientBackBars, startCoachPreview } from './features/catalog.js?v=9';
import { bindShellBars, runShellBars1, runShellBars2, brandCall, piTag, mountFieldArt, onbArtUrl, onbTag, applyOnbGrid, brandIconEl, iconSvg, goClientMode, renderAppbar, paintAppbar, appbarRole, renderRoleAppbar, syncAppbar, cmpErrText, homeCard, renderClientHome } from './features/shell-bars.js?v=44';
import { bindSquads, runSquads1, runSquads2, squadsCache, sqScreen, sqIsCoach, sqRole, sqIsLead, sqCanEdit, sqMe, sqSeasonNow, sqSessionsFor, sqTemplateItems, sqPhaseName, sqLoadStats, sqLoadTalk, sqLoadLogs, sqLoadReadiness, sqMigrateReadiness, SQ_ABSENCE, sqAbsenceName, sqAttendanceTotals, sqTests, sqTestName, sqTestLevel, sqTestBetter, sqTestResults, sqTestBoard, sqSaveTestsData, sqRulerEl, sqBuildTestsDoc, renderSquadToday, renderSquadBoard, renderSquadSeasonEditor, sqLeadAndStaff, sqPostTalk, sqDecide, renderSquadStaff, renderSquadMe, renderSquadHome, renderSquadSeasonView, sqMateEmails, playlistClean, playlistFill, renderFirst4, renderPushCompatHome, renderSquadsList } from './features/squads.js?v=12';
import { bindClientHome, runClientHome1, runClientHome2, runClientHome3, runClientHome4, fillClientConsultProviders, loadClientConsult, touchClientActivity, paintPreviewBar, demoExercise, refreshClientConsultBadge, clientDialDescribe, clientPrefix, sessionIsDone, wholeDayDone, firstOpenSession, countDone, totalToday, updateProgress, actualSummaryText, defaultActualSets, liftKey, rememberLift, lastLiftLine, saveActualSets, sectionTint, exerciseFallbackArt, exerciseSetCount, daySetCount, dayMinutes, weekDates, setsDoneFor, renderBeads, renderSessStats, appendOwnBuilder, appendOwnWorkout, ensureOwnLinks, bw, bwDayFromPlan, openBuildWorkout, clientStateCard, syncCardCheck, clientExerciseCard, buildFocusList, focusEntry, renderFocusLogBox, syncFocusToList, closeFocus, sessionClockAt, sessionClockResume, sessionClockStart, sessionClockClear } from './features/client-home.js?v=11';
import { mountMiniCircle } from './features/mini-circle.js?v=1';
import { bindWorkoutTools, runWorkoutTools1, runWorkoutTools2, runWorkoutTools3, fx, fxToast, MINI_KEY, fxMiniSave, fxMiniForget, fxHideMini, fxMiniSync, fxPaintMini, fxOnSet, fxAfterRender, fxStopAll, fw, fwPaint, fwReset, swapsToday, setSwapToday, libEntryForExercise, swapCandidates, focusShownExercise, renderFocusAfter } from './features/workout-tools.js?v=57';
import { bindRehabNutrition, runRehabNutrition1, runRehabNutrition2, runRehabNutrition3, showClientRehab, mealName, foodCategoryName, foodCategoryIcon, makeFoodItem, foodById, foodDisplayName, nutritionDescribe, renderTotals, readTargets, fillMealPicker, openFoodDetail, showNutrition, allFoods } from './features/rehab-nutrition.js?v=7';
import { bindClientNutrition, runClientNutrition1, runClientNutrition2, runClientNutrition3, supplementById, suppText, renderSuppChips, renderSuppList, renderSuppPlanInto, renderSuppPlan, fillFoodCatSelect, resetFoodPage, foodTermFusha, renderFoodList, renderFuelCard, logDay, loggingDayStamp, isLoggingDay, saveFoodLog, eatenTotals, waterGoal, renderWaterCard, foodPicker, pickerMeal, unitName, foodServings, tidyNumber, openFoodPicker, closeFoodPicker, scanSelfEmail, scanTargetInfo, scanSignedIn, scanLogSetFor, scanGuessMeal } from './features/client-nutrition.js?v=9';
import { bindMealsActivity, runMealsActivity1, runMealsActivity2, renderClientMeals, showClientSupplements, shoppingListButton, actList, renderActivityRings, keepNewestEntries, showClientActivity, classesMessage, weekStamps, classCapacity, safeMapUrl, classInfoRow, classPhotoEl, classInfoBox, resetClassForm, renderClasses } from './features/meals-activity.js?v=11';
import { bindClassesSpecialists, runClassesSpecialists1, runClassesSpecialists2, runClassesSpecialists3, classById, clientNameOf, fillMemberPicker, loadProgressFor, renderBoards, renderClassMembers, renderClassExercises, addExerciseToCurrentClass, paintLiveState, classBookingBlocked, cancelClassSpot, classBookButton, renderBoardsInto, renderPendingSpecialtyNote, renderMyLibraryAccess, loadProviderOwnReviews, fillSpecialtySelect, providerFromDoc, loadProviders } from './features/classes-specialists.js?v=9';
import { bindAboutPage, runAboutPage1, runAboutPage2, runAboutPage3, runAboutPage4, localiseReps, WELCOME_PILLAR_KEYS, loadWelcomeTrustStat, loadWelcomeTeamPreview, renderAudienceDeck, renderWelcomeFaq, fillProviderApplySpecialtySelect, fillLeadInterestSelect, loadWelcomeStories, updateStickyCta, renderChoiceRows, renderChoiceDial, renderGenderRows, fillGenderSelect } from './features/about-page.js?v=64';
import { initWelcomeC } from './features/welcome-c.js?v=3';
import './features/program-picker.js?v=1';
import { renderClientDash } from './features/client-dash.js?v=15';
import { renderCoachDash } from './features/coach-dash.js?v=2';
import { bindIntake, runIntake1, runIntake2, runIntake3, runIntake4, runIntake5, runIntake6, runIntake7, runIntake8, runIntake9, runIntake10, renderWorkNatureRows, fillWorkNatureSelect, sleepHoursName, sleepBlocksName, renderSleepHoursRows, renderSleepBlocksRows, fillSleepExtraSelects, sleepQualityName, renderSleepQualityRows, fillSleepQualitySelect, trainingDaysName, mealsPerDayName, renderTrainingDaysRows, fillTrainingDaysSelect, renderMealsPerDayRows, fillMealsPerDaySelect, setObMealTimes, readObMealTimes, fillDobSelects, calcAge, activityName, renderActivityTiles, fillActivitySelect, goalName, renderGoalTiles, renderSportGroupTiles, fillGoalSelect, SPORT_GROUP_KEYS, renderSportRows, scheduleFor, toggleInList, renderFocusChips, isValidEmail, phoneErrorText, fillPhoneCodeSelect, renderBodyTypes, OB_FIELDS, OB_BG_STAGES, fill_, obStepsOn, obStepOf, obRenderStep, scrollToFirstMissing, normalizeHealth, healthIsEmpty, activeHealthItems, healthName, needsClearance, clearanceOk, clearanceStatusOf, clearanceTitle, trimesterOf, loadHealthFor, healthIconEl, FEMALE_ONLY_CONDITIONS, cycleDayOf, cyclePhaseOf, cycleActive, renderCycleCard, canClearMedical, CLEARANCE_STATES, clearanceRows, loadClearanceRequests, clearanceIsPending, renderClearanceList, decideClearance, SOURCE_KEYS, sourceName, refProviders, renderExtraChoices, renderTopSports, obDoctor, setObDoctor, obHealthDeclined, setObHealthDeclined } from './features/intake.js?v=12';
import { bindCalls, startCall, onThreadCall } from './features/video-call.js?v=2';
import { bindLabs, openLabs } from './features/labs.js?v=3';
import { bindCoachCard, runCoachCard1, runCoachCard2, prettyTime, renderCoachBasics, renderCoachHealth, renderSafetyBanner, renderSafetySheet, safetySheet, healthPayloadFromForm, ratingStatsFor, starsDisplayMarkup, isOwnerEmailNow, isLegacyCoachAccount, mailBase, hideTestProviderFromMe, isFullAdminAccount, accessOverrideActive, isAccessBlocked, fetchPlans, planName, planEffectivePrice, planDurationMonths, fillPlanDurationSelect, paymentInstructionLines, renderPlansInto } from './features/coach-card.js?v=15';
import { bindChat, runChat1, runChat2, chatMessagesList, chatInput, chatMessage, chatPanel, chatViewerIsCoach, chatMe, chatThreadRef, chatMsgsRef, chatReadKey, chatHue, chatAvatar, chatPhotoOf, chatTime, chatDayLabel, chatListTime, chatIsMine, chatOtherReadAt, chatSenderName, CHAT_TICK_ONE, CHAT_TICK_TWO, chatMarkRead, chatSenderFields, chatPaintHead, chatReopenCurrent, openChatTeam, openChatDm, openChatThread, askAiConsent, aiChatAvailable, aiClientContext, aiTyping, aiFailed, chatPost, chatReportErrText, chatIsBlocked, chatPanelShow, chatPanelPaint, openChatInbox, loadChatInbox } from './features/chat.js?v=8';
import { bindSubscriptions, runSubscriptions1, runSubscriptions2, runSubscriptions3, loadSubscriptionScreen, openProviderSubscriptionBtn, refreshProviderSubBanner, currentAccessLockReason, showAccessLocked, newPlanDurationSelect, adminLeadsBadge, paintAdminBadge, refreshPendingSpecsBadge, loadAdminPanel, sendWelcomeMail, newProviderPlanSpecialty, fillProviderPlanSpecialtySelect, newProviderPlanDurationSelect, loadProviderSubscriptionScreen } from './features/subscriptions.js?v=22';
import { bindMedicalTeam, runMedicalTeam1, runMedicalTeam2, runMedicalTeam3, runMedicalTeam4, runMedicalTeam5, runMedicalTeam6, runMedicalTeam7, runMedicalTeam8, loadMedLibrary, touchProviderActivity, nameParts, providerShortName, providerInitials, providerTint, providerAvatar, renderTeamPicker, openProviderSheet, refreshHotspots, loadInjuryHistory, injuryMapSex, injuryMapHideLegacy, injuryMapSkeleton, injuryHistoryBlockRender, injuryMapAttach, openInjuryFromSquad, fetchClientInjuryReports, refreshInjuryBadge, loadCoachInjuryReports, sessionTypesForSpecialty, sessionTypeName, bookingStatusName, fetchClientBookings, loadProviderBookings, showCalcTab, fillCalcSelects, calcResultLine } from './features/medical-team.js?v=10';
import { bindCalculators, runCalculators1, runCalculators2, runCalculators3, runCalculators4, runCalculators5, progressForClientLabel, showProgressTab, ibDateInput, paintIbDate, setIbDate, ibFile, ibFileLabel, ibList, ibSummary, ciMessage, ciList, apptDateInput, apptTimeInput, apptNoteInput, apptMessage, showWorkoutDone, renderSessionsPanel, fillCheckinSelects, ibScanCache, ibIsInlineImage, ibWriteScan, ibLoadScan, ibEntryLine, renderAppointment } from './features/calculators.js?v=5';
import { bindStoreNotify, runStoreNotify1, runStoreNotify2, runStoreNotify3, fillStoreCategoryFilter, fillStorePayMethodSelect, showClientStore, fillProductCategorySelect, loadStoreProductsAdmin, loadStoreOrdersAdmin, verifyPending, needsEmailVerify, verifySoftStart, renderVerifyBanner, verifyContinueUrl, paintVerifyText, paintVerifyCooldown, showVerifyScreen, NOTIF_KEEP_DAYS, NOTIF_PAGE, CHAT_PAGE, notifMe, notifFill, teamEmailsOf, notify, notifyProgramChange, notifyChat, notifyNewTeamMembers, paintNotifBell, renderNotifList, openNotifScreen, isIosDevice, isStandaloneApp, pushSupported, pushIsOnHere, pushConfigured, renderPushBox, getPushToken, savePushToken } from './features/store-notify.js?v=29';
import { bindExerciseSheets, runExerciseSheets1, runExerciseSheets2, runExerciseSheets3, runExerciseSheets4, renderTipCard, loadTipsAdmin, renderRemindBox, refreshPushSilently, sendPush, saveClientLang, LIB_GROUP_ORDER, SUBCATS, subName, normAr, libQueryTokens, libMediaUrl, exMediaUpgrade, prepLibEntry, expandIndexRow, rehabLibEntries, baseLibrary, ensureExerciseDetails, buildLibExercise, quickAddLibExercise, clientCautionKeys, libLevelText, openExerciseSheet, closeAnatomyViewer, openAnatomyViewer, templateValues, trKey, tr, modalityValueText, exerciseText, ADV_MODE_DOMAIN, ADV_QUICK, ADV_PANEL, advisorAllowed, advEl, advisorCall, advisorCheckAccess, advisorConditionKeys, advisorEntryAllowed, advisorPayload } from './features/exercise-sheets.js?v=16';
import { bindHealthConnect, runHealthConnect1, runHealthConnect2, runHealthConnect3, advisorRender, advisorBuildExercise, scriptCall, loadProgressPhotos, heatCheck, pwFill, pwRead, providerWorkEl, WEAR_KEEP, renderWearables, stravaRefresh, engIsSelf, engDate, engShift, engWeekIdx, engBits, engHash, engDaysWord, engDaysBetween, engDayFromSource } from './features/health-connect.js?v=5';
import { renderFeed, renderBlocked, stripViewer, latestFriendPost } from './features/friend-posts.js?v=2';
import { mountDocs } from './features/doc-upload.js?v=2';
import { bindSocial, runSocial1, runSocial2, engCompute, engNudgeText, engLegendItems, engLevelBlock, renderEngRecap, engSheet, openEngSheet, engWeekdayName, renderEngSheet, engToast, engCelebrate, engConfetti, SOC_CHEERS, SOC_MAX_FRIENDS, socStories, socMyStories, socCheersIn, socCheersOut, socSeenStories, socMe, socPair, socShortName, socOther, socOtherName, socActive, socActiveEmails, socSeenLoad, socMakeCode, socSyncPub, socLoadStories, socLoadCheers, socMenu, socConfirmRemove, socAskReport, socCheer, socStoryOwners, socAvatar, socSheet, openSocSheet, socMiniRings, renderSocRank, renderSocAdd, openStoryComposer, provSocLoad, openStoryViewer } from './features/social.js?v=11';
import { bindAdminExtras, runAdminExtras1, runAdminExtras2, loadSocialAdmin, CHAL_METRICS, chalLoaded, chalL, chalInit, renderChalRow, openChalSheet, chalTargetText, openPtsSheet, socInviterFromLink, IB_EXTRA_KEYS, ibExtraChips, ibAnalyzeEntry, ibAnalysisBlock, foodPrefName, foodPrefWidget, cleanFoodPrefs, foodPrefDecorate, renderNutFoodPrefs, physioHasContent, physioCanEdit, physioCanView, phToday, phDateText, phRomDef, phRomName, phSideText, phProtoName, phEl, phSelect, phSideSelect, phPainOptions, phDelBtn, phEnsureDatalists } from './features/admin-extras.js?v=12';
import { bindSeasonPlan, runSeasonPlan1, runSeasonPlan2, runSeasonPlan3, runSeasonPlan4, runSeasonPlan5, runSeasonPlan6, physioShow, renderPhProgress, renderPhSessions, physioPersist, physioHomeCard, showClientPhysio, pwValidCoords, pwParseMap, pwMapStatus, pwMapPaint, providerCoords, providerMapHref, providerDistanceKm, kmText, providerMapRow, planLoadTemplates, pv, planDef, planCompName, planPeriodType, planWeekTypeInfo, planLoadLevel, planAlignStart, planItemName, planItemMedia, planBasisText, planItemLine, planSessionItems, planDocId, planFetch, planEl, planInput, planSelect, planChips, planSelectFree, planLoadSlider, paintPlanSaveBar, renderPlan, planSheetOpen, planSheetClose, openPlanDay, PLAN_GROUP_LETTERS, planGroupLabel, planGroupSummary, planGroupsEditor, PLAN_KIND_LIB, PLAN_KIND_PRESETS, planAddBlank, planSessionToDay, renderClientPlanCard } from './features/season-plan.js?v=6';
import { bindSportLibrary, runSportLibrary, renderHub, hubLoadCustom, openHub, hubStatusChip, hubTplWeeks, loadTestResults, planSaveAsTemplate, planCustomTemplates, authEmailLower, syncProviderPublic, backfillProviderPublic, upsertUserRegistry, injuryStaffFor, fetchStaffInjuryReports, backfillInjuryStaff, teamListOf, fetchMyClientDocs, backfillTeamEmails } from './features/sport-library.js?v=4';

/* ============================================================
   حارس الكتابة في قاعدة البيانات
   Firestore بيرفض أي حقل قيمته undefined ويرمي الشاشة كلها في الخطأ.
   ده حصل فعلًا في التسجيل: حقل "مين رشحك" كان بيطلع undefined لو
   مستند المتخصص مالوش حقل email، فالعميل ميقدرش يكمّل تسجيل خالص.
   بدل ما نلاحق كل حقل على حدة، بنشيل أي undefined من أي بيانات
   رايحة للداتابيز. الحقل الفاضي بيتشال، والباقي بيتكتب عادي.
   ============================================================ */

/* حماية المعاينة: في وضع «معاينة كعميل» ممنوع أي كتابة على مستند مش بتاع
   حساب المستخدم نفسه. القرار من مسار المستند (ref.path) مش من متغير خارجي،
   والقراءة والتنقل والشكل مابيتأثروش. «أنا كعميل» بيكتب على مستنداته هو
   فبيعدي عادي. */
function previewWriteBlocked(ref) {
  if (!previewMode) return false;
  var own = '';
  try { own = String((auth && auth.currentUser && auth.currentUser.email) || '').toLowerCase(); } catch (e) { own = ''; }
  var path = (ref && ref.path) ? String(ref.path) : '';
  var segs = path.split('/');
  var owner = (segs.length >= 2 ? segs[1] : '').toLowerCase();
  if (own && owner === own) return false;
  try { console.warn('[preview-guard] blocked write:', path); } catch (e) {}
  return true;
}

/*
 * ذاكرة قصيرة لقراءات المجموعات شبه الثابتة (المتخصصون، بطاقاتهم العامة، الباقات):
 * كل فتح لشاشة كان يعيد قراءة المجموعة كاملة من Firestore، وهذا ما يستهلك الحد
 * اليومي المجاني. الآن تُقرأ مرة كل 5 دقائق لكل جلسة، وتُمسح فور أي كتابة في
 * المجموعة نفسها من هذا الملف، فتظهر التعديلات مباشرة لمن كتبها.
 */
const READ_CACHE_MS = 5 * 60 * 1000;
/* حد مستند Firestore ميجا (1,048,576 بايت) — بنسيب هامش للأمان */
const NUTRITION_DOC_LIMIT = 1000000;
const READ_CACHE_COLLECTIONS = ['providers', 'providerPublic', 'plans'];
const readCache = new Map();
function getDocsCached(name) {
  const hit = readCache.get(name);
  if (hit && Date.now() - hit.at < READ_CACHE_MS) return hit.promise;
  const promise = getDocs(collection(db, name));
  readCache.set(name, { at: Date.now(), promise: promise });
  promise.catch(function () { if (readCache.get(name) && readCache.get(name).promise === promise) readCache.delete(name); });
  return promise;
}
function dropReadCache(ref) {
  const top = String((ref && ref.path) || '').split('/')[0];
  if (READ_CACHE_COLLECTIONS.indexOf(top) !== -1) readCache.delete(top);
}

function setDoc(ref, data, options) {
  dropReadCache(ref);
  if (previewWriteBlocked(ref)) return Promise.resolve();
  return track(options === undefined
    ? fbSetDoc(ref, dropUndefined(data))
    : fbSetDoc(ref, dropUndefined(data), options));
}

function addDoc(ref, data) {
  dropReadCache(ref);
  if (previewWriteBlocked(ref)) return Promise.resolve({ id: '', path: '' });
  /* من غير نت: المعرّف بيتولّد على الجهاز، فمفيش تكرار لما يترفع */
  if (preferLocalWrite()) { const made = doc(ref); return track(fbSetDoc(made, dropUndefined(data)), made); }
  return track(fbAddDoc(ref, dropUndefined(data)));
}

function updateDoc(ref, data) {
  dropReadCache(ref);
  if (previewWriteBlocked(ref)) return Promise.resolve();
  return track(fbUpdateDoc(ref, dropUndefined(data)));
}

function deleteDoc(ref) {
  dropReadCache(ref);
  if (previewWriteBlocked(ref)) return Promise.resolve();
  return track(fbDeleteDoc(ref));
}


/*
 * مكتبة التمارين = تمارين الحديد + الدريلات (كروس فيت/هايروكس/ملاعب/كارديو).
 * بنضمّهم في قايمة واحدة عشان البحث والفلاتر والبرامج تشتغل عليهم
 * كلهم من غير أي مسار تاني في الكود
 */
const EXERCISE_LIBRARY = BASE_EXERCISES.concat(DRILLS_LIBRARY);
const REHAB_TEMPLATES = BASE_REHAB_TEMPLATES.concat(REHAB_TEMPLATES_EXTRA);
const FOOD_LIBRARY = BASE_FOOD_LIBRARY.concat(FOOD_LIBRARY_EXTRA);
const FOOD_SERVINGS = Object.assign({}, BASE_FOOD_SERVINGS, FOOD_SERVINGS_EXTRA);
const NUTRITION_PROGRAMS = BASE_NUTRITION_PROGRAMS.concat(NUTRITION_PROGRAMS_EXTRA, NUTRITION_PROGRAMS_SPORTS);
const MODALITIES = BASE_MODALITIES.concat(MODALITIES_EXTRA);
const MODALITY_PROTOCOLS = BASE_MODALITY_PROTOCOLS.concat(MODALITY_PROTOCOLS_EXTRA);
const SUPPLEMENT_LIBRARY = BASE_SUPPLEMENT_LIBRARY.concat(SUPPLEMENT_LIBRARY_EXTRA);
const SPORT_TEMPLATES = BASE_SPORT_TEMPLATES.concat(SPORT_TEMPLATES_EXTRA, SPORT_TEMPLATES_SPORTS_A, SPORT_TEMPLATES_SPORTS_B, TEMPLATES_MED_RD);
// الإضافات بتتحط في الآخر عشان أرقام seed_0..seed_30 القديمة ما تتغيّرش
const MED_LIBRARY_SEED = BASE_MED_LIBRARY_SEED.concat(MED_LIBRARY_SEED_EXTRA, MED_LIBRARY_RD);

const app = initializeApp(firebaseConfig);
/*
 * Firebase App Check: يثبت أن الطلبات تأتي من موقع ADAM نفسه لا من برنامج آلي.
 * مفتاح الموقع عام بطبيعته (مقيّد بنطاقي adamxfit.com و dradamcoach.github.io).
 * الإلزام غير مفعّل في لوحة Firebase؛ هذا للمراقبة فقط حتى نتأكد من الأرقام.
 */
const APP_CHECK_SITE_KEY = '6LfK-0wuAAAAAFII4qndWqRWBtdD4baLS3mKhHf_';
/* 22 ديسمبر: اتعطّلت للكل بعد رفض 403 عطّل الدخول. دلوقتي تجربة على جهاز بعينه بس:
 * افتح الموقع بـ ?appcheck=1 للتشغيل على الجهاز ده، و ?appcheck=0 للإيقاف.
 * ماتشغّلهاش للكل قبل ما التجربة تنجح على كمبيوتر وآيفون وأندرويد. */
const APP_CHECK_PARAM = new URLSearchParams(location.search).get('appcheck');
let APP_CHECK_ENABLED = false;
try {
  if (APP_CHECK_PARAM === '1') localStorage.setItem('adam_appcheck', '1');
  if (APP_CHECK_PARAM === '0') localStorage.removeItem('adam_appcheck');
  APP_CHECK_ENABLED = localStorage.getItem('adam_appcheck') === '1';
} catch (error) {}
try {
  if (APP_CHECK_ENABLED) {
    const appCheck = initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(APP_CHECK_SITE_KEY), isTokenAutoRefreshEnabled: true });
    if (APP_CHECK_PARAM === '1') {
      // نتيجة التجربة تظهر على الشاشة علشان تتشاف من الموبايل
      Promise.race([
        getAppCheckToken(appCheck).then(function () { return 'نجح فحص الحماية على هذا الجهاز.'; }),
        new Promise(function (resolve) { setTimeout(function () { resolve('لم يصل رد فحص الحماية خلال 20 ثانية.'); }, 20000); })
      ]).catch(function (error) { return 'فشل فحص الحماية: ' + ((error && error.code) || 'غير معروف'); })
        .then(function (message) { alert(message); });
    }
  }
} catch (error) {
  console.warn('App Check', error);
}
const auth = getAuth(app);
const db = initializeFirestore(app, Object.assign({ experimentalAutoDetectLongPolling: true }, offlineCacheSettings()));

/* عضويات الكلاسات وطلبات دفع المتخصصين — في مستندات خاصة (features/private-data.js) */
const privateData = createPrivateData({ doc, collection, query, where, getDoc, getDocs, setDoc, deleteDoc, writeBatch, runTransaction, increment, deleteField, touched: dropReadCache }, db);

/* أول ما الإدارة تدخل: أي بيانات بالشكل القديم تتنقل من المستندات اللي بيقراها أي حساب */
function movePrivateData() {
  if (!isFullAdminAccount()) return;
  privateData.migrateClasses().catch(function () { /* هيتعاد الدخول الجاي */ });
  privateData.migrateProviderPayments().catch(function () { /* هيتعاد الدخول الجاي */ });
}
initOffline(auth, db);

const LIBRARY_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const IMAGE_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const MAX_SOURCE_BYTES = 12 * 1024 * 1024;   // أقصى حجم للصورة الأصلية قبل الضغط
const MAX_STORED_BYTES = 700 * 1024;         // أقصى حجم بعد الضغط (حد Firestore مليون بايت)
const IMAGE_MAX_SIDE = 520;                  // أطول ضلع للصورة بعد التصغير
// صور التمارين بتتخزن جوه مستند البرنامج نفسه مع باقي التمارين، فبنصغّرها
// أكتر من باقي الصور عشان برنامج كامل بصور مايعديش حد المستند (1 ميجا)
const EXERCISE_IMAGE_MAX_SIDE = 360;

/* ============================ اللغة ============================ */

const TEXT = { ar: AR, en: EN };

if (document.documentElement.classList.contains('ios-app')) {
  TEXT.ar.hero2_sub = 'تمرين · تأهيل · تغذية';
  TEXT.en.hero2_sub = 'Training · Rehab · Nutrition';
}


/* أدوات الملاعب والصالات الوظيفية بتتضم لنفس القايمة */
Object.keys(DRILL_EQUIPMENT).forEach(function (key) {
  if (!EQUIPMENT[key]) EQUIPMENT[key] = DRILL_EQUIPMENT[key];
});


/* الموقع يفتح بالإنجليزي، ومن يختار العربي تُحفظ لغته */
/* ?lang=ar|en في الرابط (مثل رابط تأكيد البريد الذي قد يُفتح في متصفح آخر) يغلب ويُحفظ */
let lang = (function () {
  const q = (location.search.match(/[?&]lang=(ar|en)\b/) || [])[1];
  if (q) { try { localStorage.setItem('adam-lang', q); } catch (e) { /* وضع التصفح الخاص */ } return q; }
  try { return localStorage.getItem('adam-lang') === 'ar' ? 'ar' : 'en'; } catch (e) { return 'en'; }
})();

function t(key) {
  return (TEXT[lang] && TEXT[lang][key]) || key;
}

function fill(key, values) {
  let out = t(key);
  Object.keys(values).forEach(function (name) {
    out = out.replace('{' + name + '}', values[name]);
  });
  return out;
}

/*
 * أيقونات SVG بديلة لإيموجي الحالة (✅ / ⚠️) في رسائل الواجهة —
 * setStatusMessage(el, text, type) بيمسح العنصر ويحط أيقونة (لو فيه)
 * وبعدها نص عادي. type: 'success' أو 'warning' أو null (نص بدون أيقونة).
 */
const STATUS_ICON_SUCCESS = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="8 12.5 11 15.5 16 9"></polyline></svg>';
const STATUS_ICON_WARNING = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 21.5 20h-19L12 3.5z"></path><line x1="12" y1="9.5" x2="12" y2="13.5"></line><circle cx="12" cy="16.8" r="0.6" fill="currentColor" stroke="none"></circle></svg>';
const DELETE_ICON_SVG = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

function setStatusMessage(el, text, type) {
  el.innerHTML = '';
  if (type === 'success' || type === 'warning') {
    const icon = document.createElement('span');
    icon.className = 'inline-icon status-icon';
    icon.innerHTML = type === 'success' ? STATUS_ICON_SUCCESS : STATUS_ICON_WARNING;
    el.appendChild(icon);
  }
  const label = document.createElement('span');
  label.textContent = text;
  el.appendChild(label);
}

function muscleName(key) {
  const m = MUSCLES[key] || MUSCLE_NAMES[key];
  return (m && m[lang]) || key || '';
}

function equipName(key) {
  return (EQUIPMENT[key] && EQUIPMENT[key][lang]) || key || t('all_equipment');
}

/* اسم تمرين من مكتبة التمارين المحلية (ثنائي اللغة) — لو الاسم نص عادي
   (مصدر قديم) بيرجعه زي ما هو من غير تعديل */
function exerciseLibName(exercise) {
  if (!exercise || !exercise.name) return '';
  return (typeof exercise.name === 'object') ? (exercise.name[lang] || exercise.name.ar || exercise.name.en || '') : exercise.name;
}

/* نص مترجم مجمّع لقائمة عضلات (مصفوفة مفاتيح زي primaryMuscles) —
   بيتحط جاهز جوه makeExercise() لما نضيف تمرين من المكتبة */
function musclesListText(muscles) {
  return (Array.isArray(muscles) ? muscles : []).map(muscleName).join(lang === 'ar' ? '، ' : ', ');
}

function days() {
  return TEXT[lang].days;
}

function daysShort() {
  return TEXT[lang].days_short;
}

/* اختصار حرف/تلات حروف — لشريط الأسبوع الضيّق في شاشة العميل */
function daysMini() {
  return TEXT[lang].days_mini;
}

const langButton = document.getElementById('lang-btn');

function applyLanguage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === 'ar') ? 'rtl' : 'ltr';
  langButton.textContent = (lang === 'ar') ? 'English' : 'عربي';

  document.querySelectorAll('[data-t]').forEach(function (node) {
    node.textContent = t(node.getAttribute('data-t'));
  });

  document.querySelectorAll('[data-t-ph]').forEach(function (node) {
    node.placeholder = t(node.getAttribute('data-t-ph'));
  });

  document.querySelectorAll('[data-t-title]').forEach(function (node) {
    const text = t(node.getAttribute('data-t-title'));
    node.title = text;
    node.setAttribute('aria-label', text);
  });

  refreshAll();
}

/* مراجعة الشاشات (210): اللغة داخل الإعدادات كمان */
var cpLangBtn = document.getElementById('cp-lang-btn');
if (cpLangBtn) cpLangBtn.addEventListener('click', function () { langButton.click(); });

langButton.addEventListener('click', function () {
  lang = (lang === 'ar') ? 'en' : 'ar';
  try { localStorage.setItem('adam-lang', lang); } catch (e) { /* وضع التصفح الخاص */ }
  fillSportSelect(document.getElementById('new-sport'), true);
applyLanguage();
  storyCardPaint();
});


/* ============================ عام ============================ */

const today = new Date().toDateString();
const todayIndex = (new Date().getDay() + 1) % 7;

const MEAL_ICONS = { breakfast: 'sunrise', lunch: 'plate', dinner: 'moon', snack: 'cup' };

function sectionIconSvg(key) {
  return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (SECTION_ICON_SVG_PATHS[key] || '') + '</svg>';
}

function mealIconSvg(key) {
  return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (MEAL_ICON_SVG_PATHS[key] || '') + '</svg>';
}

function setIconLabel(el, svgMarkup, text) {
  el.innerHTML = '';
  const icon = document.createElement('span');
  icon.className = 'inline-icon';
  icon.innerHTML = svgMarkup;
  el.appendChild(icon);
  el.appendChild(document.createTextNode(' ' + (text || '')));
}

function sectionName(key) {
  return t('sec_' + key);
}

/* أسماء مناطق الخريطة للجميع — المدرب مابيحمّلش موديول الخريطة، فكان بيشوف
   الـids بالإنجليزي (chest-upper، deltoid-front). بنحمّل نفس ملف المناطق
   اللي الموديول بيقراه، مرة واحدة. */
var injuryRegionLabelsPromise = null;
function ensureRegionLabels() {
  if (typeof window !== 'undefined' && window.INJURY_REGION_LABELS && Object.keys(window.INJURY_REGION_LABELS).length) return Promise.resolve(window.INJURY_REGION_LABELS);
  if (injuryRegionLabelsPromise) return injuryRegionLabelsPromise;
  injuryRegionLabelsPromise = fetch('muscle-map/regions.json').then(function (r) { return r.json(); }).then(function (data) {
    var out = {};
    ['muscles', 'deep'].forEach(function (k) {
      (data[k] || []).forEach(function (row) {
        if (row && (row.id || row.svg_id) && (row.label_ar || row.label_en)) {
          out[row.svg_id || row.id] = { ar: row.label_ar || row.label_en, en: row.label_en || row.label_ar };
        }
      });
    });
    var groups = data.groups_on_map || {};
    Object.keys(groups).forEach(function (id) {
      var g = groups[id];
      if (g && (g.label_ar || g.label_en)) out[id] = { ar: g.label_ar || g.label_en, en: g.label_en || g.label_ar };
    });
    Object.keys(INJURY_JOINTS || {}).forEach(function (id) {
      out[id] = { ar: INJURY_JOINTS[id].ar || INJURY_JOINTS[id].en, en: INJURY_JOINTS[id].en || INJURY_JOINTS[id].ar };
    });
    window.INJURY_REGION_LABELS = Object.assign(window.INJURY_REGION_LABELS || {}, out);
    return window.INJURY_REGION_LABELS;
  }).catch(function () { return {}; });
  return injuryRegionLabelsPromise;
}

function bodyPartName(key) {
  const known = BODY_PARTS[key] && BODY_PARTS[key][lang];
  if (known) return known;
  /* مناطق خريطة الإصابة (من muscle-map) مش في BODY_PARTS؛
     الخريطة بتنشر أسماءها على window.INJURY_REGION_LABELS */
  const regions = (typeof window !== 'undefined' && window.INJURY_REGION_LABELS) || {};
  const region = regions[key];
  if (region) return (lang === 'en' ? (region.en || region.ar) : (region.ar || region.en)) || key || '';
  return key || '';
}

/* بترجع true لو أي حقل من حقول التفاصيل التشريحية متملي */
function exerciseHasAnatomyDetail(exercise) {
  return !!(exercise && (exercise.goal || exercise.primaryMuscles || exercise.secondaryMuscles || exercise.origin || exercise.insertion || exercise.injuryBenefit || exercise.howTo || exercise.cues));
}

/* نص وصف المجموعات — تفصيلي لو متوفر، وإلا الشكل التقليدي sets × reps */
function setsSummaryText(exercise) {
  return localiseReps(setsSummaryRaw(exercise));
}

function setsSummaryRaw(exercise) {
  if (exercise.setDetails && exercise.setDetails.length) {
    return exercise.setDetails.map(function (set, index) {
      const parts = [(set.reps || '?') + '×' + (set.weight || '?' ) + (lang === 'ar' ? 'كجم' : 'kg')];
      if (set.rest) parts.push(set.rest);
      return (index + 1) + ') ' + parts.join(' — ');
    }).join('   ');
  }
  // الوقت والمسافة بيتكتبوا بشكلهم بدل "× عدات"
  const type = exercise.exType || '';
  if (type === 'distance_time') {
    const parts = [exercise.distance, exercise.duration].filter(Boolean).join(' / ');
    if (parts) return (Number(exercise.sets) > 1 ? exercise.sets + ' × ' : '') + parts;
  }
  if (type === 'time' && exercise.duration) return exercise.sets + ' × ' + exercise.duration;
  if (type === 'distance' && exercise.distance) return exercise.sets + ' × ' + exercise.distance;
  return exercise.sets + ' × ' + exercise.reps;
}

function findLibraryImage(englishName) {
  if (!libraryData || !englishName) return '';

  const target = normaliseName(englishName);
  if (!target) return '';
  const targetWords = target.split(' ').filter(function (w) { return w.length > 2; });
  if (!targetWords.length) return '';

  let best = null;
  let bestScore = 0;

  libraryData.forEach(function (exercise) {
    if (!exercise.images || !exercise.images.length) return;
    // الاسم ممكن يكون نص عادي (المكتبة الكبيرة زمان) أو كائن {ar,en}
    // (الشكل الموحّد بعد الدمج) — بنقارن دايمًا بالاسم الإنجليزي
    const rawName = (exercise.name && typeof exercise.name === 'object')
      ? (exercise.name.en || exercise.name.ar || '')
      : exercise.name;
    if (!rawName) return;
    const candidate = normaliseName(rawName);

    let score = 0;
    if (candidate === target) {
      score = 100;
    } else {
      const candidateWords = candidate.split(' ');
      let hits = 0;
      targetWords.forEach(function (word) {
        if (candidateWords.indexOf(word) !== -1) hits++;
      });
      // لازم تطابق أغلب الكلمات المهمة، مش كلمة واحدة
      const coverage = hits / targetWords.length;
      if (coverage >= 0.75) score = coverage * 50 - Math.abs(candidateWords.length - targetWords.length);
    }

    if (score > bestScore) {
      bestScore = score;
      best = exercise;
    }
  });

  return (best && bestScore >= 30) ? best.images[0] : '';
}

/*
 * بتدوّر على تمرين في مكتبة التمارين المحلية بالاسم الإنجليزي وترجّع
 * المستند نفسه (مش الصورة بس) — عشان نقدر ناخد منه الاسم العربي والصورة
 * والعضلات وطريقة الأداء. بتستخدمها برامج التمرين اللي جايه بالإنجليزي.
 */
function matchLibraryExercise(englishName) {
  const target = normaliseName(englishName);
  if (!target) return null;
  const targetWords = target.split(' ').filter(function (w) { return w.length > 2; });
  if (!targetWords.length) return null;

  let best = null;
  let bestScore = 0;

  /* بنطابق على المكتبة كلها (libraryData) مش على المكتبة الأساسية بس — البحث كان
     محصور في exercise-library.js + الدريلات، فأي تمرين في الفهرس الموسّع أو في
     برامج التأهيل كان بيقع من المطابقة ويرجع صف بإيده من غير صورة. */
  (libraryData || EXERCISE_LIBRARY).forEach(function (exercise) {
    const enName = (exercise.name && exercise.name.en) ? exercise.name.en : '';
    if (!enName) return;
    const candidate = normaliseName(enName);

    let score = 0;
    if (candidate === target) {
      score = 100;
    } else {
      const candidateWords = candidate.split(' ');
      let hits = 0;
      targetWords.forEach(function (word) {
        if (candidateWords.indexOf(word) !== -1) hits++;
      });
      const coverage = hits / targetWords.length;
      if (coverage >= 0.75) score = coverage * 50 - Math.abs(candidateWords.length - targetWords.length);
    }

    if (score > bestScore) {
      bestScore = score;
      best = exercise;
    }
  });

  return (best && bestScore >= 30) ? best : null;
}

function sportName(id) {
  // "جيم" مش رياضة في القايمة — دي حصة برنامج المدرب نفسه في جدول العميل
  if (id === 'gym') return t('sched_gym');
  const sport = SPORTS.filter(function (s) { return s.id === id; })[0];
  return sport ? sport[lang] : '';
}

function sportGroupName(key) {
  return (SPORT_GROUPS[key] && SPORT_GROUPS[key][lang]) || key;
}

function sportGroupStyle(group) {
  return SPORT_GROUP_STYLE[group] || SPORT_GROUP_STYLE.other;
}

function sportGroupIconSvg(group) {
  const style = sportGroupStyle(group);
  return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="' + style.color + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + style.path + '</svg>';
}

/* شارة نوع الرياضة: أيقونة ملوّنة + اسم الرياضة، زي أنواع التمرين في Apple Fitness */
function setSportTag(el, sportId) {
  el.innerHTML = '';
  const sport = sportById(sportId);
  const group = sport ? sport.group : 'other';
  const style = sportGroupStyle(group);
  el.style.borderInlineStartColor = style.color;
  const icon = document.createElement('span');
  icon.className = 'inline-icon';
  icon.innerHTML = sportGroupIconSvg(group);
  el.appendChild(icon);
  el.appendChild(document.createTextNode(' ' + sportName(sportId)));
}

function sportById(id) {
  return SPORTS.filter(function (s) { return s.id === id; })[0] || null;
}

function metricFieldName(key) {
  return (METRIC_FIELDS[key] && METRIC_FIELDS[key][lang]) || key;
}

function metricFieldUnit(key) {
  const f = METRIC_FIELDS[key];
  return (f && f.unit && f.unit[lang]) || '';
}

/* بيملا أي <select> بكل الرياضات، مجمّعة حسب النوع */
function fillSportSelect(select, includeEmpty) {
  const keep = select.value;
  select.innerHTML = '';

  if (includeEmpty) {
    const none = document.createElement('option');
    none.value = '';
    none.textContent = t('pick_sport');
    select.appendChild(none);
  }

  Object.keys(SPORT_GROUPS).forEach(function (group) {
    const inGroup = SPORTS.filter(function (s) { return s.group === group; });
    if (!inGroup.length) return;

    const optgroup = document.createElement('optgroup');
    optgroup.label = sportGroupName(group);

    inGroup.forEach(function (sport) {
      const option = document.createElement('option');
      option.value = sport.id;
      option.textContent = sport[lang];
      optgroup.appendChild(option);
    });

    select.appendChild(optgroup);
  });

  select.value = keep;
}

const CATEGORY_KEYS = {
  'strength': 'cat_strength',
  'stretching': 'cat_stretching',
  'cardio': 'cat_cardio',
  'plyometrics': 'cat_plyometrics',
  'powerlifting': 'cat_powerlifting',
  'strongman': 'cat_strongman',
  'olympic weightlifting': 'cat_olympic',
  'crossfit': 'cat_crossfit',
  'hyrox': 'cat_hyrox',
  'agility': 'cat_agility',
  'conditioning': 'cat_conditioning',
  'track': 'cat_track',
  /* أنواع الكتالوج الموحّد (library/exercises-unified.js) — الترجمة موجودة أصلًا */
  'core': 'cat_core',
  'rehab': 'cat_rehab',
  'athletic': 'cat_athletic',
  'mobility': 'cat_mobility',
  'warmup': 'cat_warmup',
  'testing': 'cat_testing',
  'tactical': 'cat_tactical',
  'speed': 'cat_speed',
  'functional': 'cat_functional'
};

function categoryName(key) {
  return CATEGORY_KEYS[key] ? t(CATEGORY_KEYS[key]) : key;
}

/* لما تفتح المكتبة من قسم معيّن، نقترح النوع المناسب تلقائيًا */
const SECTION_DEFAULT_CATEGORY = {
  warmup: 'stretching',
  main: 'strength',
  cardio: 'cardio',
  mobility: 'stretching',
  flexibility: 'stretching'
};

const welcomeScreen = document.getElementById('welcome-screen');
const welcomeStickyCta = document.getElementById('welcome-sticky-cta');
const welcomeFaqList = document.getElementById('welcome-faq-list');
const welcomeTeamSection = document.getElementById('welcome-team-section');
const welcomeTeamGrid = document.getElementById('welcome-team-grid');
const welcomeStoriesSection = document.getElementById('welcome-stories-section');
const welcomeStoriesGrid = document.getElementById('welcome-stories-grid');
const providerSubscriptionScreen = document.getElementById('provider-subscription-screen');
const paSpecialtyMulti = document.getElementById('pa-specialty-multi');
const trialEndedScreen = document.getElementById('trial-ended-screen');
const trialBanner = document.getElementById('trial-banner');
const loginScreen = document.getElementById('login-screen');
const clientsScreen = document.getElementById('clients-screen');
const coachScreen = document.getElementById('coach-screen');
const libraryScreen = document.getElementById('library-screen');
const mylibScreen = document.getElementById('mylib-screen');
const clientScreen = document.getElementById('client-screen');
let coachPreviewOn = false; // معاينة كمدرب (للمالك فقط)
let previewMode = false; // معاينة كعميل (للمالك فقط)
let personalMode = false; // «أنا كعميل»: المدرب/المتخصص/العامل يستخدم ADAM لنفسه ببياناته الحقيقية
const foodScreen = document.getElementById('food-screen');
const supplementsScreen = document.getElementById('supplements-screen');
const subscriptionScreen = document.getElementById('subscription-screen');
const adminPanelScreen = document.getElementById('admin-panel-screen');
const chatScreen = document.getElementById('chat-screen');
const chatInboxScreen = document.getElementById('chat-inbox-screen');
let currentChatEmail = '';
let chatUnsub = null;
let chatReturnScreen = null;
const calculatorsScreen = document.getElementById('calculators-screen');
let calcReturnScreen = null;
const progressScreen = document.getElementById('progress-screen');
let progressReturnScreen = null;
let progressTargetEmail = '';
const logoutButton = document.getElementById('logout-btn');

/* لوحات وتابات التغذية — معرَّفة هنا مع باقي الشاشات لأن
   setCoachMode و setClientMode بيستخدموها قبل قسم التغذية في الملف */
const nutritionPanel = document.getElementById('nutrition-panel');
const tabNutrition = document.getElementById('tab-nutrition');
const clientNutritionPanel = document.getElementById('client-nutrition');
const ctabNutrition = document.getElementById('ctab-nutrition');
const clientActivityPanel = document.getElementById('client-activity');
const ctabActivity = document.getElementById('ctab-activity');
const activityRingsSvg = document.getElementById('activity-rings-svg');
const activityRingsLegend = document.getElementById('activity-rings-legend');
const classesScreen = document.getElementById('classes-screen');
const classDetailScreen = document.getElementById('class-detail-screen');
const clientClassesPanel = document.getElementById('client-classes');
const ctabClasses = document.getElementById('ctab-classes');
const clientStorePanel = document.getElementById('client-store');
const ctabStore = document.getElementById('ctab-store');

const clearanceScreen = document.getElementById('clearance-screen');
const adherenceScreen = document.getElementById('adherence-screen');
const providersScreen = document.getElementById('providers-screen');
const providersList = document.getElementById('providers-list');
const providersMessage = document.getElementById('providers-message');
const pvSpecialtyMulti = document.getElementById('pv-specialty-multi');

const providerHomeScreen = document.getElementById('provider-home-screen');
const providerHomeTitle = document.getElementById('provider-home-title');
const providerHomeSpecialty = document.getElementById('provider-home-specialty');
const providerHomeMessage = document.getElementById('provider-home-message');
const phName = document.getElementById('ph-name');
const phSpecialtyBox = document.getElementById('ph-specialty-box');
const phSpecialtyMulti = document.getElementById('ph-specialty-multi');
const phPhoto = document.getElementById('ph-photo');
const phPhotoLabel = document.querySelector('#ph-photo-label span');
const phPhotoBox = document.getElementById('ph-photo-box');
const phPhotoPreview = document.getElementById('ph-photo-preview');
const phBio = document.getElementById('ph-bio');
const phBioEn = document.getElementById('ph-bio-en');
/* النبذة بلغة الواجهة: لو مفيش نسخة بلغتك بنعرض اللي موجود */
function providerBioText(p) {
  if (!p) return '';
  return lang === 'en' ? (p.bioEn || p.bio || '') : (p.bio || p.bioEn || '');
}
const phCerts = document.getElementById('ph-certs');
const phRatingSummary = document.getElementById('ph-rating-summary');
const phReviewsList = document.getElementById('ph-reviews-list');
const phOpenMedlibBtn = document.getElementById('ph-open-medlib-btn');
const phBackBtn = document.getElementById('ph-back-btn');

const signupScreen = document.getElementById('signup-screen');
const signupMessage = document.getElementById('signup-message');

const onboardingScreen = document.getElementById('onboarding-screen');
const onboardingMessage = document.getElementById('onboarding-message');
const obPhoto = document.getElementById('ob-photo');
const obPhotoLabel = document.querySelector('#ob-photo-label span');
const obPhotoBox = document.getElementById('ob-photo-box');
const obPhotoPreview = document.getElementById('ob-photo-preview');
const obName = document.getElementById('ob-name');
const obGender = document.getElementById('ob-gender');
const obGenderRows = document.getElementById('ob-gender-rows');
const obDobDay = document.getElementById('ob-dob-day');
const obDobMonth = document.getElementById('ob-dob-month');
const obDobYear = document.getElementById('ob-dob-year');
[obDobDay, obDobMonth, obDobYear].forEach(function (el) { if (el) el.addEventListener('change', function () { obGuardianToggle(); }); });
/* البند P5: خانة موافقة ولي الأمر تظهر بس لو العمر من 13 لـ 17 */
function obGuardianToggle() {
  const row = document.getElementById('ob-guardian-row');
  if (!row) return;
  const age = calcAge(Number(obDobDay.value), Number(obDobMonth.value), Number(obDobYear.value));
  row.classList.toggle('hidden', !(age >= 13 && age < 18));
}
const obWeight = document.getElementById('ob-weight');
const obHeight = document.getElementById('ob-height');
const obActivity = document.getElementById('ob-activity');
const obSport = document.getElementById('ob-sport');
/*
 * أكتر من رياضة وأكتر من هدف وجدول أسبوعي.
 * مهم: حقول sport و goal المفردة بتفضل موجودة ومتساوية بأول عنصر
 * في القايمة — عشان كل الكود القديم (شاشة المدرب، برامج الرياضات،
 * التقرير اليومي، سياق المساعد الذكي) يفضل شغال من غير ما نلمسه
 */
let obSports = [];
let obGoals = [];
let obSchedule = [];   // [{ day, sport, time }]
const obSportRows = document.getElementById('ob-sport-rows');
const obSportRowsLabel = document.getElementById('ob-sport-rows-label');

const teamScreen = document.getElementById('team-screen');
const teamList = document.getElementById('team-list');
const teamMessage = document.getElementById('team-message');
const teamSaveBtn = document.getElementById('team-save-btn');
const teamSkipBtn = document.getElementById('team-skip-btn');
const teamBackBtn = document.getElementById('team-back-btn');

const teamViewScreen = document.getElementById('team-view-screen');
const teamViewList = document.getElementById('team-view-list');

/* ---------- بروفايل العميل — يقدر يفتحه ويعدّله بنفسه في أي وقت ---------- */
const clientProfileScreen = document.getElementById('client-profile-screen');

/* ربط أجزاء features/ باللي محتاجاه من الملف ده (قبل أي استدعاء ليها) */
bindProfile({ fill, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fillSportSelect, clientScreen, clientProfileScreen, openProfileEditor, problemText, showScreen, compressImage, iconSvg, sleepQualityName, trainingDaysName, mealsPerDayName, activityName, goalName, obRenderStep, isFullAdminAccount, aiChatAvailable, fetchWelcomeSettings, readLang: function () { return lang; }, readCurrentProviderData: function () { return currentProviderData; }, getOnboardingEditMode: function () { return onboardingEditMode; }, readClientEmail: function () { return clientEmail; }, getTRAINING_DAYS_KEYS: function () { return TRAINING_DAYS_KEYS; }, getMEALS_PER_DAY_KEYS: function () { return MEALS_PER_DAY_KEYS; }, getSLEEP_QUALITY_KEYS: function () { return SLEEP_QUALITY_KEYS; }, getMONTH_NAMES: function () { return MONTH_NAMES; }, getACTIVITY_LEVELS: function () { return ACTIVITY_LEVELS; }, getGOAL_KEYS: function () { return GOAL_KEYS; }, getWelcomeSettings: function () { return welcomeSettings; } });
bindNav({ storyClose, auth, t, showScreen, setClientMode, chatReopenCurrent, loadChatInbox, getAccountPauseEmail: function () { return accountPauseEmail; }, getAccountPauseAvailable: function () { return accountPauseAvailable; } });
bindAuthAccount({ privateData, deleteDoc, auth, db, t, fill, sportName, welcomeScreen, trialBanner, clientProfileScreen, navCanGoBack, hideBootSplash, showRouteLoading, hideRouteLoading, closeSessionOverlays, showScreen, changeOwnAccountPause, routeUser, injuryMapSex, verifyContinueUrl, tr, readLang: function () { return lang; }, getPreviewMode: function () { return previewMode; }, getAccountPauseEmail: function () { return accountPauseEmail; }, getAccountPausePending: function () { return accountPausePending; }, getAccountPauseAvailable: function () { return accountPauseAvailable; }, getLoginMessage: function () { return loginMessage; } });
bindCoachHome({ openClassesTab: function () { showScreen(classesScreen); fillSportSelect(clSport, true); resetClassForm(); loadClasses(); }, openLibraryTab: function () { libraryContext = 'home'; libBackLabel('back_to_client'); showScreen(libraryScreen); loadLibrary(); }, openDirectoryRequest, openDirectoryAdmin, sqL, setDoc, db, TEXT, t, fill, today, setSportTag, clientsScreen, specialtiesHaveFlag, problemText, applyClientsFilter, loadClients, openCoachScreen, startCoachPreview, brandCall, iconSvg, startClientPreview, startPersonalClient, isFullAdminAccount, openChatThread, providerInitials, providerTint, loadTipsAdmin, authEmailLower, readLang: function () { return lang; }, getPreviewMode: function () { return previewMode; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderSpecialty: function () { return currentProviderSpecialty; }, readCurrentProviderSpecialties: function () { return currentProviderSpecialties; }, getClientsMessage: function () { return clientsMessage; }, getClientsAll: function () { return clientsAll; }, getClientsShown: function () { return clientsShown; }, getClientsFilter: function () { return clientsFilter; }, getLeadsPendingCount: function () { return leadsPendingCount; }, getJoinPending: function () { return joinPending; } });
bindMediaPreview({ EXERCISE_LIBRARY, IMAGE_BASE, MAX_SOURCE_BYTES, EXERCISE_IMAGE_MAX_SIDE, t, DELETE_ICON_SVG, exerciseLibName, exerciseHasAnatomyDetail, setsSummaryText, findLibraryImage, compressImage, localiseReps, exMediaUpgrade, tr, exerciseText, readLang: function () { return lang; }, getLightbox: function () { return lightbox; }, getLightboxTitle: function () { return lightboxTitle; }, getLightboxImages: function () { return lightboxImages; }, getEX_TAG_ICON_REST: function () { return EX_TAG_ICON_REST; }, getEX_TAG_ICON_LOAD: function () { return EX_TAG_ICON_LOAD; }, getEX_TAG_ICON_TEMPO: function () { return EX_TAG_ICON_TEMPO; }, getLibraryData: function () { return libraryData; }, getUnifiedById: function () { return unifiedById; } });
bindCoachProgram({ driveFilesBox, showRehab, setDoc, updateDoc, REHAB_TEMPLATES, db, t, fill, setStatusMessage, muscleName, days, daysShort, sectionIconSvg, setIconLabel, sectionName, bodyPartName, sportName, clientsScreen, tabNutrition, approvedScopes, problemText, showScreen, hasManySessions, dayHasPlan, loadClients, addShot, coachExerciseItem, setCoachMode, showCoachDays, coachTarget, renderCoachSessions, addToTarget, libraryImageFor, pickLibraryImage, adamImgEl, persistSelf, exitSelfBuilder, showNutrition, prettyTime, loadCoachInjuryReports, notify, notifyProgramChange, tr, readLang: function () { return lang; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderData: function () { return currentProviderData; }, getLightbox: function () { return lightbox; }, getLightboxTitle: function () { return lightboxTitle; }, getLightboxImages: function () { return lightboxImages; }, readCoachWeek: function () { return coachWeek; }, readCoachRehab: function () { return coachRehab; }, getCoachDay: function () { return coachDay; }, getCoachSession: function () { return coachSession; }, readCurrentClient: function () { return currentClient; }, readCurrentClientName: function () { return currentClientName; }, readCoachMode: function () { return coachMode; }, getCoachTitle: function () { return coachTitle; }, getCoachMessage: function () { return coachMessage; }, getTargetSection: function () { return targetSection; }, getCoachMuscle: function () { return coachMuscle; }, getTabTraining: function () { return tabTraining; }, getTargetPhase: function () { return targetPhase; }, getSelfMode: function () { return selfMode; } });
bindTemplates({ libCacheGet, libCacheSet, libCacheDrop, showRehab, setDoc, addDoc, SPORT_TEMPLATES, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, setStatusMessage, days, findLibraryImage, matchLibraryExercise, sportName, sportGroupName, sportById, libraryScreen, foodScreen, guardLibrary, problemText, libraryEntryById, coachTarget, saveCurrentDay, showCoachDay, docTooBig, updateTemplatePhotoPreview, openLibrary, ensureRemoteLibrary, sportGroupPhotoUrl, sportPhotoUrl, photoTag, renderLibrary, compressImage, renderFoodList, prepLibEntry, ensureExtraLibrary, ensureExerciseDetails, buildLibExercise, templateValues, tr, phToday, phDateText, authEmailLower, readLang: function () { return lang; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderData: function () { return currentProviderData; }, readCoachWeek: function () { return coachWeek; }, readCoachRehab: function () { return coachRehab; }, getCoachDay: function () { return coachDay; }, readCoachMode: function () { return coachMode; }, getCoachMessage: function () { return coachMessage; }, getTargetSection: function () { return targetSection; }, getTargetPhase: function () { return targetPhase; }, getCoachSport: function () { return coachSport; }, getMyTemplates: function () { return myTemplates; }, getLibMessage: function () { return libMessage; }, getFoodMessage: function () { return foodMessage; } });
bindCatalog({ IMAGE_BASE, MAX_STORED_BYTES, t, fill, muscleName, equipName, exerciseLibName, musclesListText, libraryScreen, ctabNutrition, ctabActivity, ctabClasses, ctabStore, ensureLibraryImagesLoaded, libraryImageFor, pickLibraryImage, buildCautionIndex, loadUnifiedLibrary, ensureRemoteLibrary, rebuildLibraryFilters, setClientMode, enterCoachPreview, loadClientConsult, showClientRehab, showClientNutrition, showClientActivity, showClientClasses, isFullAdminAccount, showClientStore, subName, normAr, libQueryTokens, prepLibEntry, rehabLibEntries, ensureExtraLibrary, quickAddLibExercise, clientCautionKeys, libLevelText, openExerciseSheet, readCurrentProviderEmail: function () { return currentProviderEmail; }, getLibraryData: function () { return libraryData; }, getLibSearch: function () { return libSearch; }, getLibMuscle: function () { return libMuscle; }, getLibEquip: function () { return libEquip; }, getActiveCategory: function () { return activeCategory; }, getLibGrid: function () { return libGrid; }, getLibMessage: function () { return libMessage; }, getLibraryContext: function () { return libraryContext; }, getUnifiedList: function () { return unifiedList; }, getCautionIndex: function () { return cautionIndex; }, getLIB_PAGE: function () { return LIB_PAGE; }, getCtabTraining: function () { return ctabTraining; }, getCtabRehab: function () { return ctabRehab; }, getLibActiveSub: function () { return libActiveSub; }, getLibMediaOnly: function () { return libMediaOnly; }, getLibSafeOnly: function () { return libSafeOnly; } });
bindShellBars({ renderClientTiles, runModeLoader, getDocsCached, setDoc, db, t, fill, todayIndex, fillSportSelect, clientsScreen, libraryScreen, clientScreen, adminPanelScreen, progressScreen, ctabNutrition, classesScreen, providerSpecialties, showScreen, rehabHasContent, loadClients, renderAdminTabs, loadLibrary, setClientMode, renderSquadHome, renderFirst4, renderPushCompatHome, daySetCount, dayMinutes, renderWeekStreak, openBuildWorkout, logDay, saveFoodLog, eatenTotals, waterGoal, renderWaterCard, resetClassForm, loadClasses, isFullAdminAccount, openChatInbox, notify, renderTipCard, advisorCall, heatCheck, renderEngCard, renderSocBar, renderChalRow, physioHomeCard, showClientPhysio, readLang: function () { return lang; }, getProgressReturnScreen: function () { return progressReturnScreen; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, getCurrentProviderData: function () { return currentProviderData; }, getClientNutrition: function () { return clientNutrition; }, getClientWeek: function () { return clientWeek; }, getClientRehab: function () { return clientRehab; }, readClientEmail: function () { return clientEmail; }, getClientRecord: function () { return clientRecord; }, readClientName: function () { return clientName; }, getSetsDoneToday: function () { return setsDoneToday; }, getClientMode: function () { return clientMode; }, getCtabTraining: function () { return ctabTraining; }, getCtabRehab: function () { return ctabRehab; }, getHomeHello: function () { return homeHello; }, getHomeCards: function () { return homeCards; }, getClientAppbar: function () { return clientAppbar; }, getClSport: function () { return clSport; } });
bindSquads({ mirrorSquadLog, sqL, sqPlanViewers, sqCanSeeProgram, renderSquadSeason, filterMyClients, getDocsCached, setDoc, addDoc, updateDoc, deleteDoc, SPORT_TEMPLATES, db, t, fill, exerciseLibName, days, matchLibraryExercise, sportName, fillSportSelect, clientsScreen, clientScreen, problemText, showScreen, isFullCoachRole, libraryEntryById, templateSectionsForSport, templateTitle, isMyTemplate, templateById, setClientMode, sqStopLive, openSquad, renderSquad, isFullAdminAccount, chatSenderFields, openChatInbox, fetchWelcomeSettings, openInjuryFromSquad, openProgress, notify, openNotifScreen, isIosDevice, isStandaloneApp, pushSupported, pushConfigured, libMediaUrl, prepLibEntry, ensureExtraLibrary, openExerciseSheet, pv, planCompName, planPeriodType, planLoadLevel, planSessionItems, openPlan, fetchMyClientDocs, readLang: function () { return lang; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderData: function () { return currentProviderData; }, readCurrentClient: function () { return currentClient; }, getMyTemplates: function () { return myTemplates; }, readClientEmail: function () { return clientEmail; }, getClientRecord: function () { return clientRecord; }, readClientName: function () { return clientName; }, getProgressHistory: function () { return progressHistory; }, readSquadCurrent: function () { return squadCurrent; }, readSquadLogs: function () { return squadLogs; }, getSquadReturn: function () { return squadReturn; }, getSquadTalk: function () { return squadTalk; }, readSquadPlan: function () { return squadPlan; }, getSquadReady: function () { return squadReady; }, getSquadAvail: function () { return squadAvail; }, getWelcomeSettings: function () { return welcomeSettings; } });
/* تقدير السعرات من الصورة: شغال بس لما المالك يفعّله من الإعدادات بعد نشر كود السيرفر */
window.adamFoodAi = {
  enabled: async function () {
    const w = welcomeSettings || await fetchWelcomeSettings();
    return !!(w && w.url && w.foodAiEnabled);
  },
  estimate: function (dataUrl) {
    return scriptCall('food_photo', { image: String(dataUrl).split(',')[1] || '', lang: lang });
  }
};
bindCalls({ setDoc, t, me: chatMe, threadRef: chatThreadRef,
  reportNote: async function (th) {
    const snap = await getDocs(query(collection(db, 'injuryReports'), where('clientEmail', '==', th.clientEmail)));
    const open = snap.docs.map(function (x) { return x.data(); }).filter(function (r) { return (r.status || 'requested') !== 'done' && (th.kind !== 'dm' || (r.staff || []).indexOf(th.providerEmail) !== -1); });
    if (!open.length) return '';
    if (th.kind !== 'dm') return lang === 'en' ? 'Your injury report is visible to your team' : 'تقرير إصابتك ظاهر أمام فريقك';
    return lang === 'en' ? 'Your injury report is visible to the specialist' : 'تقرير إصابتك ظاهر أمام المتخصص';
  },
  announce: function (text) { return chatPost({ text: text, call: true }, text); } });
document.getElementById('chat-call-btn').addEventListener('click', function () {
  if (chatThread) startCall(chatThread, document.getElementById('chat-title-text').textContent);
});
bindLabs({ db, collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, t, compressImage });
document.getElementById('open-labs-coach-btn').addEventListener('click', function () {
  if (currentClient) openLabs({ email: currentClient, viewer: 'staff' });
});
window.adamOpenLabs = function () { if (clientEmail) openLabs({ email: clientEmail, viewer: 'client' }); };
bindClientHome({ stopRestTimer, setDoc, db, t, fill, setStatusMessage, days, today, todayIndex, sectionIconSvg, exerciseHasAnatomyDetail, setsSummaryText, clientsScreen, clientScreen, problemText, showScreen, daySessions, sessionKeyPrefix, dayHasPlan, adamFigure, openPreview, thumbSrc, libraryEntryById, exerciseDisplayName, consultNoteDocId, consultDateText, consultRequestCard, piTag, loadClientConsultTeam, clientView, renderClientSessionTabs, renderWeekStreak, saveBuiltWorkout, openSelfBuilder, saveFocusSession, fxHideMini, fxStopAll, showClientDay, localiseReps, showWorkoutDone, notify, libMediaUrl, prepLibEntry, ensureExtraLibrary, buildLibExercise, phDateText, readLang: function () { return lang; }, getPreviewMode: function () { return previewMode; }, getPersonalMode: function () { return personalMode; }, getEX_TAG_ICON_REST: function () { return EX_TAG_ICON_REST; }, getEX_TAG_ICON_LOAD: function () { return EX_TAG_ICON_LOAD; }, getEX_TAG_ICON_TEMPO: function () { return EX_TAG_ICON_TEMPO; }, getLibraryData: function () { return libraryData; }, getClientWeek: function () { return clientWeek; }, getClientDay: function () { return clientDay; }, getSessionDay: function () { return sessionDay; }, getClientSession: function () { return clientSession; }, readClientEmail: function () { return clientEmail; }, getClientRecord: function () { return clientRecord; }, getClientSport: function () { return clientSport; }, getSelfWeekData: function () { return selfWeekData; }, getClientWeekCoach: function () { return clientWeekCoach; }, readClientName: function () { return clientName; }, getActualSetsToday: function () { return actualSetsToday; }, getLiftLast: function () { return liftLast; }, getSetsDoneToday: function () { return setsDoneToday; }, getCtabConsultBadge: function () { return ctabConsultBadge; }, getClientConsultProvider: function () { return clientConsultProvider; }, getClientConsultText: function () { return clientConsultText; }, getClientConsultSendBtn: function () { return clientConsultSendBtn; }, getClientConsultMessage: function () { return clientConsultMessage; }, getClientConsultReplies: function () { return clientConsultReplies; }, getClientConsultRequests: function () { return clientConsultRequests; }, readClientConsultTeam: function () { return clientConsultTeam; }, getClientSections: function () { return clientSections; }, getProgress: function () { return progress; }, getDayVolumeEl: function () { return dayVolumeEl; }, getWeekVolumeEl: function () { return weekVolumeEl; }, getFocusMode: function () { return focusMode; }, getFocusList: function () { return focusList; }, getFocusIndex: function () { return focusIndex; }, getConsultFilesPicker: function () { return consultFilesPicker; } });
bindWorkoutTools({ EXERCISE_LIBRARY, auth, db, t, fill, exerciseLibName, today, todayIndex, ctabNutrition, daySessions, sessionKeyPrefix, libraryEntryById, exerciseDisplayName, goClientMode, playlistClean, clientView, clientPrefix, countDone, totalToday, updateProgress, saveProgress, exerciseSetCount, setsDoneFor, syncCardCheck, buildFocusList, focusEntry, renderFocus, openFocus, closeFocus, fxWatchFinish, showClientDay, mealName, foodDisplayName, logDay, eatenTotals, waterGoal, libMediaUrl, readLang: function () { return lang; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, getClientNutrition: function () { return clientNutrition; }, getAccountPauseEmail: function () { return accountPauseEmail; }, readCoachWeek: function () { return coachWeek; }, readCurrentClient: function () { return currentClient; }, readCurrentClientName: function () { return currentClientName; }, getLibraryData: function () { return libraryData; }, getClientWeek: function () { return clientWeek; }, getClientDay: function () { return clientDay; }, getSessionDay: function () { return sessionDay; }, getClientSession: function () { return clientSession; }, readClientEmail: function () { return clientEmail; }, getClientRecord: function () { return clientRecord; }, getSetsDoneToday: function () { return setsDoneToday; }, getClientTraining: function () { return clientTraining; }, getClientSections: function () { return clientSections; }, getFinishButton: function () { return finishButton; }, getResetButton: function () { return resetButton; }, getFocusMode: function () { return focusMode; }, getClientWatchToday: function () { return clientWatchToday; }, getWATER_GOAL_DEFAULT: function () { return WATER_GOAL_DEFAULT; } });
bindRehabNutrition({ sqL, NUTRITION_DOC_LIMIT, setDoc, FOOD_LIBRARY, NUTRITION_PROGRAMS, db, t, fill, DELETE_ICON_SVG, setStatusMessage, days, mealIconSvg, setIconLabel, bodyPartName, coachScreen, foodScreen, guardLibrary, problemText, showScreen, rehabHasContent, piTag, iconSvg, actualSummaryText, defaultActualSets, saveRehabProgress, sectionTint, exerciseSetCount, setsDoneFor, renderBeads, persistSelf, clientStateCard, syncCardCheck, clientExerciseCard, showNutritionDays, renderSuppPlan, fillFoodCatSelect, loadMyFoods, unitName, foodServings, notifyProgramChange, tr, renderNutFoodPrefs, readLang: function () { return lang; }, readCoachNutrition: function () { return coachNutrition; }, getNutDay: function () { return nutDay; }, readCurrentClient: function () { return currentClient; }, getCoachMessage: function () { return coachMessage; }, getClientRehab: function () { return clientRehab; }, getSelfMode: function () { return selfMode; }, getRehabSetsDoneToday: function () { return rehabSetsDoneToday; }, getRehabDoneToday: function () { return rehabDoneToday; }, getRehabActualSetsToday: function () { return rehabActualSetsToday; }, getTargetMeal: function () { return targetMeal; }, getMyFoods: function () { return myFoods; }, readClientEmail: function () { return clientEmail; }, listCoachClients: async function () { await loadClientsCache(); return clientsCache; }, setCoachNutrition: function (v) { coachNutrition = v; } });
window.__adamFoodDetail = openFoodDetail;
bindClientNutrition({ setDoc, FOOD_SERVINGS, SUPPLEMENT_LIBRARY, auth, db, t, fill, setStatusMessage, todayIndex, coachScreen, supplementsScreen, guardLibrary, problemText, showScreen, addShot, libraryImageFor, renderMoreBtn, iconSvg, liftKey, renderBeads, mealName, foodCategoryName, makeFoodItem, openFoodDetail, showNutrition, allFoods, loadMyFoods, showClientNutrition, localiseReps, tr, engRefreshSoon, foodPrefDecorate, authEmailLower, readLang: function () { return lang; }, getCoachPreviewOn: function () { return coachPreviewOn; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCoachNutrition: function () { return coachNutrition; }, getNutDay: function () { return nutDay; }, getClientNutrition: function () { return clientNutrition; }, getCNutDay: function () { return cNutDay; }, getLightbox: function () { return lightbox; }, getLightboxTitle: function () { return lightboxTitle; }, getLightboxImages: function () { return lightboxImages; }, readCurrentClient: function () { return currentClient; }, readCurrentClientName: function () { return currentClientName; }, getCoachMessage: function () { return coachMessage; }, getLIB_PAGE: function () { return LIB_PAGE; }, readClientEmail: function () { return clientEmail; }, readClientName: function () { return clientName; }, getTargetMeal: function () { return targetMeal; }, getFoodSearch: function () { return foodSearch; }, getFoodList: function () { return foodList; }, getFoodMessage: function () { return foodMessage; }, getCfName: function () { return cfName; }, getCfCat: function () { return cfCat; }, getActiveFoodCat: function () { return activeFoodCat; }, getClientFoodLog: function () { return clientFoodLog; }, getWATER_GOAL_DEFAULT: function () { return WATER_GOAL_DEFAULT; } });
bindMealsActivity({ privateData, setDoc, addDoc, updateDoc, deleteDoc, FOOD_LIBRARY, FOOD_SERVINGS, db, MAX_SOURCE_BYTES, t, fill, DELETE_ICON_SVG, setStatusMessage, days, todayIndex, mealIconSvg, setIconLabel, sportName, sportById, metricFieldName, metricFieldUnit, fillSportSelect, clientsScreen, clientNutritionPanel, activityRingsSvg, activityRingsLegend, classesScreen, problemText, showScreen, loadClients, compressImage, iconSvg, clientStateCard, mealName, foodCategoryIcon, makeFoodItem, foodById, foodDisplayName, allFoods, supplementById, renderSuppPlanInto, foodTermFusha, logDay, isLoggingDay, saveFoodLog, loadFoodLog, unitName, foodServings, tidyNumber, openFoodPicker, scanSelfEmail, scanGuessMeal, showClientNutrition, renderActivity, saveActivity, loadClasses, openClassDetail, isFullAdminAccount, authEmailLower, readLang: function () { return lang; }, getClasses: function () { return classes; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderData: function () { return currentProviderData; }, getClientActivity: function () { return clientActivity; }, getClientNutrition: function () { return clientNutrition; }, readCurrentClient: function () { return currentClient; }, readCurrentClientName: function () { return currentClientName; }, getClientWeek: function () { return clientWeek; }, readClientEmail: function () { return clientEmail; }, getClientSport: function () { return clientSport; }, getDoneToday: function () { return doneToday; }, getProgressHistory: function () { return progressHistory; }, getClientFoodLog: function () { return clientFoodLog; }, getClSport: function () { return clSport; } });
bindClassesSpecialists({ privateData, getDocsCached, setDoc, updateDoc, db, t, fill, DELETE_ICON_SVG, setStatusMessage, today, clientsScreen, classesScreen, classDetailScreen, clientClassesPanel, providersScreen, providersList, providersMessage, pvSpecialtyMulti, providerHomeScreen, phRatingSummary, phReviewsList, providerSpecialties, specialtiesHaveFlag, providerPendingSpecialties, libraryLabel, libraryOpenFor, libraryOpen, fillSpecialtyCheckboxes, readSpecialtyCheckboxes, setSpecialtyLabel, specialtyListName, renderSpecialtyChips, problemText, showScreen, addFig, loadClients, openPreview, iconSvg, weekStamps, classCapacity, renderClasses, refreshBoards, openLibraryForClass, stopLive, showClientClasses, showProviderHome, fetchAllProviderReviews, ratingStatsFor, starsDisplayMarkup, isFullAdminAccount, refreshPendingSpecsBadge, providerShortName, providerAvatar, openProviderSheet, notify, providerWorkEl, backfillProviderPublic, readLang: function () { return lang; }, getPreviewMode: function () { return previewMode; }, getPersonalMode: function () { return personalMode; }, getClasses: function () { return classes; }, getCurrentClass: function () { return currentClass; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderData: function () { return currentProviderData; }, getLIBRARY_KEYS: function () { return LIBRARY_KEYS; }, getLiveEnabled: function () { return liveEnabled; }, getProgressCache: function () { return progressCache; }, getClientsCache: function () { return clientsCache; }, getLibMessage: function () { return libMessage; }, readClientEmail: function () { return clientEmail; }, readClientName: function () { return clientName; }, getClassTodayList: function () { return classTodayList; }, getClassWeekList: function () { return classWeekList; }, getClassMembersList: function () { return classMembersList; }, getClMemberPick: function () { return clMemberPick; }, getClassDetailMessage: function () { return classDetailMessage; }, getLiveDot: function () { return liveDot; }, getLiveLabel: function () { return liveLabel; }, getLiveToggle: function () { return liveToggle; }, readAllProviderReviews: function () { return allProviderReviews; }, getNotifItems: function () { return notifItems; } });
bindAboutPage({ renderSpecPages, setOrbitToProviders, getDocsCached, setDoc, db, t, setStatusMessage, welcomeScreen, welcomeStickyCta, welcomeTeamSection, welcomeTeamGrid, welcomeStoriesSection, welcomeStoriesGrid, paSpecialtyMulti, loginScreen, signupScreen, signupMessage, obGender, obGenderRows, providerSpecialties, specialtiesHaveFlag, fillSpecialtyCheckboxes, readSpecialtyCheckboxes, renderSpecialtyChips, problemText, showScreen, dialRadius, piTag, applyOnbGrid, iconSvg, isValidEmail, phoneErrorText, updateObProgress, renderHealthChips, renderPregnancyBox, fetchAllProviderReviews, hideTestProviderFromMe, sendWelcomeMail, notify, readLang: function () { return lang; }, getLoginMessage: function () { return loginMessage; }, getIOS_APP: function () { return IOS_APP; }, getCHECK_ICON: function () { return CHECK_ICON; } });
bindIntake({ setDoc, updateDoc, db, t, fill, setStatusMessage, sportName, sportGroupIconSvg, clientsScreen, clearanceScreen, onboardingScreen, onboardingMessage, obPhoto, obName, obGender, obDobDay, obDobMonth, obDobYear, obGuardianToggle, obWeight, obHeight, obActivity, obSport, obSportRows, obSportRowsLabel, providerSpecialties, problemText, showScreen, renderCoachTiles, sportGroupPhotoUrl, sportPhotoUrl, photoTag, piTag, onbArtUrl, onbTag, iconSvg, renderChoiceRows, renderChoiceDial, renderScheduleRows, renderChosenSports, resetObPhoto, updateObProgress, obGoStep, wireHealthStep, wireCycleStep, clearanceCard, renderReferrerRow, mailBase, hideTestProviderFromMe, isFullAdminAccount, notify, readLang: function () { return lang; }, getObSports: function () { return obSports; }, getObGoals: function () { return obGoals; }, getObSchedule: function () { return obSchedule; }, getObPhone: function () { return obPhone; }, getObPhoneCode: function () { return obPhoneCode; }, getObGoal: function () { return obGoal; }, getObFocusChips: function () { return obFocusChips; }, getObWorkNature: function () { return obWorkNature; }, getObActivityRows: function () { return obActivityRows; }, getObWorkNatureRows: function () { return obWorkNatureRows; }, getObTrainingDays: function () { return obTrainingDays; }, getObTrainingDaysRows: function () { return obTrainingDaysRows; }, getObSleepQuality: function () { return obSleepQuality; }, getObSleepHours: function () { return obSleepHours; }, getObSleepHoursRows: function () { return obSleepHoursRows; }, getObSleepBlocks: function () { return obSleepBlocks; }, getObSleepBlocksRows: function () { return obSleepBlocksRows; }, getObSleepQualityRows: function () { return obSleepQualityRows; }, getObMealsPerDay: function () { return obMealsPerDay; }, getObMealsPerDayRows: function () { return obMealsPerDayRows; }, getObPainFlag: function () { return obPainFlag; }, getObPainNote: function () { return obPainNote; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderData: function () { return currentProviderData; }, getOnboardingEditMode: function () { return onboardingEditMode; }, getOB_STEP_COUNT: function () { return OB_STEP_COUNT; }, getObStep: function () { return obStep; }, getObFocus: function () { return obFocus; }, readClientEmail: function () { return clientEmail; }, getIOS_APP: function () { return IOS_APP; }, getCHECK_ICON: function () { return CHECK_ICON; }, getTRAINING_DAYS_KEYS: function () { return TRAINING_DAYS_KEYS; }, getMEALS_PER_DAY_KEYS: function () { return MEALS_PER_DAY_KEYS; }, getSLEEP_QUALITY_KEYS: function () { return SLEEP_QUALITY_KEYS; }, getSLEEP_QUALITY_ICONS: function () { return SLEEP_QUALITY_ICONS; }, getMONTH_NAMES: function () { return MONTH_NAMES; }, getACTIVITY_LEVELS: function () { return ACTIVITY_LEVELS; }, getGOAL_KEYS: function () { return GOAL_KEYS; }, getSelectedSportGroup: function () { return selectedSportGroup; }, getClientHealth: function () { return clientHealth; } });
bindCoachCard({ getDocsCached, setDoc, addDoc, auth, db, t, fill, setStatusMessage, days, problemText, clientScheduleForDay, scheduleSessionText, iconSvg, sleepHoursName, sleepBlocksName, sleepQualityName, trainingDaysName, mealsPerDayName, goalName, activeHealthItems, healthName, needsClearance, clearanceOk, clearanceStatusOf, clearanceTitle, trimesterOf, healthIconEl, cycleDayOf, cyclePhaseOf, cycleActive, sourceName, readLang: function () { return lang; }, getCoachPreviewOn: function () { return coachPreviewOn; }, getCoachBasics: function () { return coachBasics; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderData: function () { return currentProviderData; }, readCurrentClient: function () { return currentClient; }, readCurrentClientName: function () { return currentClientName; }, getSLEEP_QUALITY_ICONS: function () { return SLEEP_QUALITY_ICONS; }, getClientHealth: function () { return clientHealth; }, getObConditions: function () { return obConditions; }, getObPregnant: function () { return obPregnant; }, getObPostpartum: function () { return obPostpartum; }, getObCycleTrack: function () { return obCycleTrack; }, getCoachHealth: function () { return coachHealth; }, getCoachBasicsData: function () { return coachBasicsData; }, readAllProviderReviews: function () { return allProviderReviews; }, getPaymentSettings: function () { return paymentSettings; } });
bindChat({ openFriends: function () { socTab = 'friends'; socLoad().then(openSocSheet); }, filterMyClients, setDoc, addDoc, auth, db, t, fill, setStatusMessage, sportName, clientsScreen, coachScreen, clientScreen, chatInboxScreen, navBack, problemText, showScreen, readWithRetry, loadClients, setClientMode, iconSvg, loadClientConsultTeam, clientNameOf, goalName, isFullAdminAccount, stopChatListener, renderChatMessages, startChatListener, openChat, runAiQueue, notifyChat, fetchMyClientDocs, readLang: function () { return lang; }, getChatReturnScreen: function () { return chatReturnScreen; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderSpecialty: function () { return currentProviderSpecialty; }, readCurrentProviderData: function () { return currentProviderData; }, readCurrentClient: function () { return currentClient; }, readCurrentClientName: function () { return currentClientName; }, readClientEmail: function () { return clientEmail; }, getClientRecord: function () { return clientRecord; }, readClientName: function () { return clientName; }, readClientConsultTeam: function () { return clientConsultTeam; }, getChatThread: function () { return chatThread; }, getChatThreadMeta: function () { return chatThreadMeta; }, getChatLastMessages: function () { return chatLastMessages; }, getChatPhotoCache: function () { return chatPhotoCache; }, getAiReplyPending: function () { return aiReplyPending; }, getAiQueue: function () { return aiQueue; }, getWelcomeSettings: function () { return welcomeSettings; } });
bindSubscriptions({ privateData, loadChalAdmin, loadAdminComplaints, loadStoriesAdmin, loadLeadsAdmin, loadProviderApplicationsAdmin, loadRewardsAdmin, getDocsCached, setDoc, updateDoc, deleteDoc, auth, db, t, fill, DELETE_ICON_SVG, setStatusMessage, providerSubscriptionScreen, trialEndedScreen, clientsScreen, clientScreen, subscriptionScreen, adminPanelScreen, providerSpecialties, specialtiesHaveFlag, providerPendingSpecialties, fillSpecialtyCheckboxes, readSpecialtyCheckboxes, specialtyListName, problemText, showScreen, trialDaysLeft, adamFigure, loadClients, renderAdminTabs, renderCoachTiles, isFullAdminAccount, accessOverrideActive, isAccessBlocked, fetchPlans, fetchPaymentSettings, fetchPaymentPrivate, planName, planEffectivePrice, planDurationMonths, fillPlanDurationSelect, renderPlansInto, chatReportErrText, fetchWelcomeSettings, fillProductCategorySelect, loadStoreProductsAdmin, loadStoreOrdersAdmin, notify, loadSocialAdmin, readLang: function () { return lang; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderSpecialty: function () { return currentProviderSpecialty; }, readClientEmail: function () { return clientEmail; }, getPaymentSettings: function () { return paymentSettings; }, getPaymentPrivateSettings: function () { return paymentPrivateSettings; }, getPaymentPrivateOk: function () { return paymentPrivateOk; }, getLeadsPendingCount: function () { return leadsPendingCount; }, getWelcomeSettings: function () { return welcomeSettings; }, getJoinPending: function () { return joinPending; } });
bindMedicalTeam({ openChatThread, servicesEl, driveFilesBox, loadTeamView, slotWhenText, mapLinkEl, setDoc, updateDoc, MED_LIBRARY_SEED, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, setStatusMessage, ensureRegionLabels, bodyPartName, coachScreen, clientScreen, providerHomeScreen, providerHomeMessage, providerBioText, teamList, teamMessage, teamBackBtn, teamViewScreen, providerSpecialties, specialtiesHaveFlag, guardLibrary, setSpecialtyLabel, renderSpecialtyChips, problemText, showScreen, paintTrialBannerFor, addFig, addShot, compressImage, iconSvg, sqLeadAndStaff, loadClient, classInfoRow, ratingStatsFor, starsDisplayMarkup, openTeamEditor, resetInjuryForm, openInjuryScreen, injuryMapBack, openCalculators, teamEmailsOf, notify, notifyNewTeamMembers, tr, providerWorkEl, providerDistanceKm, kmText, injuryStaffFor, fetchStaffInjuryReports, teamListOf, readLang: function () { return lang; }, getCalcReturnScreen: function () { return calcReturnScreen; }, getMedLibraryScreen: function () { return medLibraryScreen; }, getMedLibraryList: function () { return medLibraryList; }, getMedLibraryMessage: function () { return medLibraryMessage; }, getMedLibraryChips: function () { return medLibraryChips; }, getMedAuthorBox: function () { return medAuthorBox; }, getMedCategoryPick: function () { return medCategoryPick; }, getMedTitle: function () { return medTitle; }, getMedBody: function () { return medBody; }, getMedImageInput: function () { return medImageInput; }, getMedImageLabel: function () { return medImageLabel; }, getMedImageBox: function () { return medImageBox; }, getMedImagePreview: function () { return medImagePreview; }, getMedRedFlagsList: function () { return medRedFlagsList; }, getBookingsList: function () { return bookingsList; }, getBookingsMessage: function () { return bookingsMessage; }, getInjuryScreen: function () { return injuryScreen; }, getInjuryPartsChips: function () { return injuryPartsChips; }, getInjuryDesc: function () { return injuryDesc; }, getInjuryMessage: function () { return injuryMessage; }, getInjuryHistoryList: function () { return injuryHistoryList; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderSpecialty: function () { return currentProviderSpecialty; }, readCurrentProviderSpecialties: function () { return currentProviderSpecialties; }, readCurrentProviderData: function () { return currentProviderData; }, getOnboardingEmail: function () { return onboardingEmail; }, getSelectedTeam: function () { return selectedTeam; }, getSelectedInjuryParts: function () { return selectedInjuryParts; }, getInjuryScanImage: function () { return injuryScanImage; }, getClientsMessage: function () { return clientsMessage; }, getLightbox: function () { return lightbox; }, getLightboxTitle: function () { return lightboxTitle; }, getLightboxImages: function () { return lightboxImages; }, readCurrentClient: function () { return currentClient; }, getTabInjuriesBadge: function () { return tabInjuriesBadge; }, getCoachInjuriesList: function () { return coachInjuriesList; }, getCoachInjuriesMessage: function () { return coachInjuriesMessage; }, readClientEmail: function () { return clientEmail; }, getClientRecord: function () { return clientRecord; }, readClientName: function () { return clientName; }, getTeamProviders: function () { return teamProviders; }, getTeamEditEmail: function () { return teamEditEmail; }, getTeamEditMode: function () { return teamEditMode; }, getInjurySquadCtx: function () { return injurySquadCtx; }, getCalcMessage: function () { return calcMessage; }, getBmrActivitySelect: function () { return bmrActivitySelect; }, getMacroGoalSelect: function () { return macroGoalSelect; }, getMACRO_GOALS: function () { return MACRO_GOALS; }, getTeamBeforeEdit: function () { return teamBeforeEdit; }, getTeamNear: function () { return teamNear; }, getInjuryFilesPicker: function () { return injuryFilesPicker; } });
bindCalculators({ loadAskBox, sqL, pgFmtKg, renderProgressSummary, setDoc, db, t, setStatusMessage, coachScreen, clientScreen, problemText, showScreen, adamEmptyArt, calcResultLine, saveSessionNote, clearIbPickedImage, openProgress, saveInbodyDoc, saveCheckinsDoc, renderInbodyList, renderCheckinList, ibClearAi, ibAnalyzeEntry, readLang: function () { return lang; }, getProgressReturnScreen: function () { return progressReturnScreen; }, readProgressTargetEmail: function () { return progressTargetEmail; }, readCurrentClient: function () { return currentClient; }, readClientEmail: function () { return clientEmail; }, getCalcMessage: function () { return calcMessage; }, getBmrActivitySelect: function () { return bmrActivitySelect; }, getMacroGoalSelect: function () { return macroGoalSelect; }, getMACRO_GOALS: function () { return MACRO_GOALS; }, getIbWeightInput: function () { return ibWeightInput; }, getIbBodyfatInput: function () { return ibBodyfatInput; }, getIbMuscleInput: function () { return ibMuscleInput; }, getIbVisceralInput: function () { return ibVisceralInput; }, getIbWaterInput: function () { return ibWaterInput; }, getIbMessage: function () { return ibMessage; }, getInbodyEntries: function () { return inbodyEntries; }, getCheckinEntries: function () { return checkinEntries; }, getProgressAppointment: function () { return progressAppointment; }, readProgressSessions: function () { return progressSessions; }, getIbPickedImage: function () { return ibPickedImage; }, getIbAiExtra: function () { return ibAiExtra; } });
bindStoreNotify({ setDoc, addDoc, updateDoc, deleteDoc, app, auth, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, DELETE_ICON_SVG, setStatusMessage, applyLanguage, clientsScreen, clientScreen, signupScreen, problemText, showScreen, addFig, routeUser, compressImage, iconSvg, isFullAdminAccount, fetchPaymentSettings, paymentInstructionLines, chatViewerIsCoach, chatSenderFields, fetchWelcomeSettings, withLang, refreshNotifCountSoon, refreshNotifCount, goToNotifTarget, renderRemindBox, sendPush, readLang: function () { return lang; }, getCurrentChatEmail: function () { return currentChatEmail; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentClient: function () { return currentClient; }, readClientEmail: function () { return clientEmail; }, getClientRecord: function () { return clientRecord; }, readClientName: function () { return clientName; }, getChatThread: function () { return chatThread; }, getWelcomeSettings: function () { return welcomeSettings; }, getTeamEditEmail: function () { return teamEditEmail; }, getNotifItems: function () { return notifItems; }, getNotifFor: function () { return notifFor; }, getNotifUnreadTotal: function () { return notifUnreadTotal; }, getJoinPending: function () { return joinPending; } });
bindExerciseSheets({ setDoc, EXERCISE_LIBRARY, REHAB_TEMPLATES, SUPPLEMENT_LIBRARY, auth, db, IMAGE_BASE, TEXT, t, fill, setStatusMessage, equipName, exerciseLibName, musclesListText, todayIndex, sportName, sportGroupName, CATEGORY_KEYS, categoryName, SECTION_DEFAULT_CATEGORY, coachScreen, problemText, showScreen, exerciseDisplayName, readRehabFields, addToTarget, libraryImageFor, resetLibPage, renderLibrary, foodDisplayName, readTargets, allFoods, addExerciseToCurrentClass, activeHealthItems, isFullAdminAccount, fetchWelcomeSettings, notifMe, withLang, notifFill, pushIsOnHere, pushConfigured, getPushToken, savePushToken, ensureExtraLibrary, buildTrDict, advisorLoadInjuries, foodPrefName, cleanFoodPrefs, planAddLibItem, readLang: function () { return lang; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCoachNutrition: function () { return coachNutrition; }, getAccountPauseEmail: function () { return accountPauseEmail; }, readCoachWeek: function () { return coachWeek; }, readCoachRehab: function () { return coachRehab; }, readCurrentClient: function () { return currentClient; }, getCurrentClientSport: function () { return currentClientSport; }, readCoachMode: function () { return coachMode; }, getTargetSection: function () { return targetSection; }, getTargetPhase: function () { return targetPhase; }, getLibraryData: function () { return libraryData; }, getLibraryContext: function () { return libraryContext; }, getUnifiedById: function () { return unifiedById; }, readClientEmail: function () { return clientEmail; }, getClientRecord: function () { return clientRecord; }, getCoachHealth: function () { return coachHealth; }, getCoachBasicsData: function () { return coachBasicsData; }, getWelcomeSettings: function () { return welcomeSettings; }, getREMIND_KINDS: function () { return REMIND_KINDS; }, getExtraLib: function () { return extraLib; }, getExtraLocalMedia: function () { return extraLocalMedia; }, getTrDict: function () { return trDict; } });
bindHealthConnect({ driveUpload, driveFilesBox, libCacheDrop, setDoc, auth, db, t, fill, setStatusMessage, exerciseLibName, days, todayIndex, sportName, problemText, rehabHasContent, libraryEntryById, wholeDayDone, mealName, foodById, supplementById, loadMyFoods, logDay, waterGoal, prettyTime, fetchWelcomeSettings, prepLibEntry, buildLibExercise, templateValues, advEl, advisorEntryAllowed, advisorApply, wearSave, stravaSync, pwMapFill, providerMapHref, providerMapRow, authEmailLower, readLang: function () { return lang; }, readProgressTargetEmail: function () { return progressTargetEmail; }, getClientActivity: function () { return clientActivity; }, getClientNutrition: function () { return clientNutrition; }, getClientWeek: function () { return clientWeek; }, getClientRehab: function () { return clientRehab; }, getSessionDay: function () { return sessionDay; }, readClientEmail: function () { return clientEmail; }, getClientRecord: function () { return clientRecord; }, getDoneToday: function () { return doneToday; }, getRehabDoneToday: function () { return rehabDoneToday; }, getProgressHistory: function () { return progressHistory; }, getClientFoodLog: function () { return clientFoodLog; }, getCoachBasicsData: function () { return coachBasicsData; }, getWelcomeSettings: function () { return welcomeSettings; }, getAdvisorDomain: function () { return advisorDomain; }, getAdvisorThreads: function () { return advisorThreads; }, getAdvisorBackups: function () { return advisorBackups; }, getAdvisorBusy: function () { return advisorBusy; }, getWearSessions: function () { return wearSessions; }, getENG_REST: function () { return ENG_REST; }, readEngStats: function () { return engStats; }, getEngWearDays: function () { return engWearDays; }, getEngRehabHistory: function () { return engRehabHistory; }, getPwMapState: function () { return pwMapState; } });
bindSocial({ engShare, setDoc, addDoc, deleteDoc, db, t, fill, todayIndex, clientsScreen, clientScreen, openChatDm, teamEmailsOf, notify, engIsSelf, engDate, engShift, engWeekIdx, engBits, engHash, engDaysWord, engDaysBetween, engDayFromSource, engSaveSoon, engNextCelebration, socAddByCode, socRemove, renderSocBar, renderSocSheet, readLang: function () { return lang; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderData: function () { return currentProviderData; }, getClientsAll: function () { return clientsAll; }, readClientEmail: function () { return clientEmail; }, getClientRecord: function () { return clientRecord; }, readClientName: function () { return clientName; }, getENG_REST: function () { return ENG_REST; }, getENG_FIRST_DAYS: function () { return ENG_FIRST_DAYS; }, getENG_MIN_RECOMPUTE: function () { return ENG_MIN_RECOMPUTE; }, getENG_KEEP_DAYS: function () { return ENG_KEEP_DAYS; }, getEngDoc: function () { return engDoc; }, getEngReady: function () { return engReady; }, getEngFirstRun: function () { return engFirstRun; }, readEngStats: function () { return engStats; }, getEngQueue: function () { return engQueue; }, getEngShowing: function () { return engShowing; }, getSocFriendships: function () { return socFriendships; }, getSocPubs: function () { return socPubs; }, getSocMyCode: function () { return socMyCode; }, getSocLoaded: function () { return socLoaded; }, getEngBonus: function () { return engBonus; } });
bindAdminExtras({ openSocSheet, modalityName, modalityById, setDoc, addDoc, updateDoc, deleteDoc, EXERCISE_LIBRARY, MODALITY_PROTOCOLS, db, t, fill, setStatusMessage, sportById, approvedScopes, addFig, iconSvg, allFoods, isFullAdminAccount, askAiConsent, saveInbodyDoc, renderInbodyList, notify, scriptCall, engIsSelf, engShift, engBits, engDaysWord, engDaysBetween, engWeekdayName, engToast, socMe, socPair, socShortName, socMenu, readLang: function () { return lang; }, readProgressTargetEmail: function () { return progressTargetEmail; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, getClientActivity: function () { return clientActivity; }, getClientRecord: function () { return clientRecord; }, readClientName: function () { return clientName; }, getCoachBasicsData: function () { return coachBasicsData; }, getInbodyEntries: function () { return inbodyEntries; }, getENG_REST: function () { return ENG_REST; }, readEngStats: function () { return engStats; }, getPH_ROM: function () { return PH_ROM; } });
bindSeasonPlan({ wireStoryCard, openClientPrint, renderModalityBox, sqL, openPlanPrint, planUsage, planNewSessionKey, planPaintChart, renderPlanPeriods, planWeekdayIndex, setDoc, db, t, fill, setStatusMessage, exerciseLibName, days, coachScreen, problemText, libraryEntryById, setCoachMode, saveCurrentDay, docTooBig, readRehabFields, setClientMode, iconSvg, goClientMode, homeCard, clientStateCard, notifyProgramChange, libMediaUrl, prepLibEntry, ensureExtraLibrary, buildLibExercise, physioHasContent, physioCanEdit, phToday, phDateText, phRomDef, phRomName, phSideText, phProtoName, phEl, phSelect, phSideSelect, phDelBtn, phEnsureDatalists, renderPhSessionForm, planSave, planTouch, openPlan, openPlanSession, openPlanTemplates, planSaveAsTemplate, readLang: function () { return lang; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentClient: function () { return currentClient; }, readCurrentClientName: function () { return currentClientName; }, getCurrentClientSport: function () { return currentClientSport; }, readCoachMode: function () { return coachMode; }, getCoachMessage: function () { return coachMessage; }, readClientEmail: function () { return clientEmail; }, getPH_ROM: function () { return PH_ROM; }, readCoachPhysio: function () { return coachPhysio; }, getClientPhysio: function () { return clientPhysio; }, getPwMapState: function () { return pwMapState; }, getTeamNear: function () { return teamNear; }, readPlanCurrent: function () { return planCurrent; }, readPlanCtx: function () { return planCtx; }, getPlanDirty: function () { return planDirty; } });
bindSportLibrary({ getDocsCached, setDoc, addDoc, updateDoc, deleteDoc, auth, db, t, fill, setStatusMessage, sportName, fillSportSelect, clientsScreen, providerSpecialties, navBack, problemText, showScreen, docTooBig, isFullAdminAccount, notify, pv, planDef, planPeriodType, planEl, planSheetOpen, planSheetClose, readLang: function () { return lang; }, readCurrentProviderEmail: function () { return currentProviderEmail; }, readCurrentProviderData: function () { return currentProviderData; }, getClientsAll: function () { return clientsAll; }, readPlanCurrent: function () { return planCurrent; } });

/* features/profile.js */
runProfile1();
const coachBasics = document.getElementById('coach-basics');

/* features/profile.js */
runProfile2();

/* تعديل كل الإجابات — بيفتح شاشة البيانات في وضع التعديل */
async function openProfileEditor() {
  const email = clientEmail;
  if (!email) return;
  onboardingEmail = email;
  onboardingIsNewSignup = false;
  onboardingEditMode = true;

  let data = null;
  try {
    const snap = await getDoc(doc(db, 'clients', email));
    data = snap.exists() ? snap.data() : null;
  } catch (error) {
    data = null;
  }
  await loadClientHealth(email);

  showScreen(onboardingScreen);
  prefillOnboarding(data);
  applyOnboardingMode();
  obResetSteps();
}

/* «أكملها لاحقًا»: نحفظ الأساسيات ونرجع له بتذكير على الرئيسية */
document.getElementById('ob-later').addEventListener('click', async function () {
  const name = obName.value.trim(), gender = obGender.value;
  const dob = { day: Number(obDobDay.value), month: Number(obDobMonth.value), year: Number(obDobYear.value) };
  const age = dob.day && dob.month && dob.year ? calcAge(dob.day, dob.month, dob.year) : 0;
  const weight = Number(obWeight.value), height = Number(obHeight.value);
  if (!name || !gender || !age || !weight || !height) { onboardingMessage.textContent = t('ob_step_need_basic'); obGoStep(!name || !gender || !age ? 1 : 2); return; }
  if (age < 13) { onboardingMessage.textContent = t('ob_under_13'); obGoStep(1); return; }
  if (age < 18 && !(document.getElementById('ob-guardian') || {}).checked) { onboardingMessage.textContent = t('ob_need_guardian'); obGuardianToggle(); obGoStep(1); return; }
  const phone = validatePhone(obPhoneCode.value, obPhone.value, true);
  if (!phone.ok) { onboardingMessage.textContent = phoneErrorText(obPhoneCode.value, phone.error); obGoStep(1); obPhone.focus(); return; }
  const terms = window.__adamConsent && window.__adamConsent.get();
  const payload = Object.assign({
    name: name, gender: gender, dob: dob, age: age, weight: weight, height: height,
    phone: obPhoneCode.value + ' ' + phone.digits, guardianConsent: age < 18,
    onboarded: true, onboardingPartial: true
  }, window.__adamObExtra ? window.__adamObExtra() : {}, obPickedImage ? { photo: obPickedImage } : {}, terms ? { termsConsentAt: terms.at, termsVersion: terms.v } : {});
  if (onboardingIsNewSignup) payload.trialStartedAt = new Date().toISOString().slice(0, 10);
  onboardingMessage.textContent = t('saving');
  try {
    await setDoc(doc(db, 'clients', onboardingEmail), payload, { merge: true });
    onboardingMessage.textContent = '';
    showScreen(clientScreen);
    loadClient(onboardingEmail);
  } catch (error) {
    onboardingMessage.textContent = problemText(error);
  }
});

function renderFinishBanner(data, email) {
  const old = document.getElementById('ob-finish-banner');
  if (old) old.remove();
  const day = new Date().toISOString().slice(0, 10);
  if (!data || !data.onboardingPartial || localStorage.getItem('adam-ob-snooze') === day) return;
  const box = document.createElement('div');
  box.id = 'ob-finish-banner';
  box.className = 'ob-finish';
  const text = document.createElement('p');
  text.textContent = stateText('أكمل بياناتك ليبني فريقك برنامجك: باقي دقيقتان.', 'أكملي بياناتك ليبني فريقك برنامجك: باقي دقيقتان.', 'Finish your details so your team can build your programme: two minutes left.');
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'ob-finish-go';
  go.textContent = stateText('أكمل الآن', 'أكملي الآن', 'Finish now');
  go.addEventListener('click', function () { openProfileEditor(); });
  const no = document.createElement('button');
  no.type = 'button';
  no.className = 'ob-finish-no';
  no.textContent = stateText('ليس اليوم', 'ليس اليوم', 'Not today');
  no.addEventListener('click', function () { localStorage.setItem('adam-ob-snooze', day); box.remove(); });
  box.append(text, go, no);
  clientScreen.prepend(box);
}
if (obBackBtn) obBackBtn.addEventListener('click', function () {
  onboardingEditMode = false;
  applyOnboardingMode();
  showScreen(clientScreen);
  loadClient(clientEmail);
});

document.getElementById('cp-save-btn').addEventListener('click', async function () {
  const name = cpName.value.trim();
  const weight = Number(cpWeight.value);
  const height = Number(cpHeight.value);

  if (!name || !weight || !height) {
    cpMessage.textContent = t('need_client_profile_fields');
    return;
  }

  const phoneRaw = document.getElementById('cp-phone').value.trim();
  const phoneCode = document.getElementById('cp-phone-code').value;
  const phoneCheck = phoneRaw ? validatePhone(phoneCode, phoneRaw, false) : null;
  if (phoneCheck && !phoneCheck.ok) { cpMessage.textContent = phoneErrorText(phoneCode, phoneCheck.error); document.getElementById('cp-phone').focus(); return; }

  cpMessage.textContent = t('saving');
  try {
    const dobDay = Number(cpDobDay.value);
    const dobMonth = Number(cpDobMonth.value);
    const dobYear = Number(cpDobYear.value);
    const payload = {
      name: name,
      weight: weight,
      height: height,
      sport: cpSport.value || '',
      activity: cpActivity.value || '',
      goal: cpGoal.value || '',
      trainingDaysPref: cpTrainingDays.value || '',
      sleepTime: cpSleepTime.value || '',
      sleepQuality: cpSleepQuality.value || '',
      wakeTime: cpWakeTime.value || '',
      mealsPerDay: cpMealsPerDay.value || '',
      firstMealTime: cpFirstMealTime.value || '',
      lastMealTime: cpLastMealTime.value || '',
      photo: cpPickedImage,
      city: document.getElementById('cp-city').value.trim()
    };
    if (phoneCheck) payload.phone = phoneCode + ' ' + phoneCheck.digits;
    // نحسب السن من تاريخ الميلاد بس لو العميل فعلاً اختار يوم/شهر/سنة
    // كاملين — عشان ميحصلش تعارض بين تاريخ ميلاد ناقص وسن قديم محفوظ
    if (dobDay && dobMonth && dobYear) {
      payload.dob = { day: dobDay, month: dobMonth, year: dobYear };
      payload.age = calcAge(dobDay, dobMonth, dobYear);
    }
    await setDoc(doc(db, 'clients', clientEmail), payload, { merge: true });
    clientName = name;
    setStatusMessage(cpMessage, t('profile_saved'), 'success');
  } catch (error) {
    cpMessage.textContent = problemText(error);
  }
});

/* features/profile.js */
runProfile3();

if (cpAiOn) {
  cpAiOn.addEventListener('change', async function () {
    if (!clientEmail || previewMode) return;
    const off = !cpAiOn.checked;
    try {
      await setDoc(doc(db, 'clients', clientEmail), { aiChatOff: off }, { merge: true });
      if (clientRecord) clientRecord.aiChatOff = off;
      else clientRecord = { aiChatOff: off };
      if (off) aiQueue = [];
      setStatusMessage(cpMessage, t(off ? 'cp_ai_off_saved' : 'cp_ai_on_saved'), 'success');
    } catch (error) {
      cpAiOn.checked = !cpAiOn.checked;
      cpMessage.textContent = problemText(error);
    }
  });
}

/* features/profile.js */
runProfile4();

const medLibraryScreen = document.getElementById('med-library-screen');
const medLibraryList = document.getElementById('med-library-list');
const medLibraryMessage = document.getElementById('med-library-message');
const medLibraryChips = document.getElementById('med-library-chips');
const medAuthorBox = document.getElementById('med-author-box');
const medCategoryPick = document.getElementById('med-category-pick');
const medTitle = document.getElementById('med-title');
const medBody = document.getElementById('med-body');
const medImageInput = document.getElementById('med-image-input');
const medImageLabel = document.querySelector('#med-image-label span');
const medImageBox = document.getElementById('med-image-box');
const medImagePreview = document.getElementById('med-image-preview');
const medRedFlagsList = document.getElementById('med-red-flags-list');

const bookingsScreen = document.getElementById('bookings-screen');
const bookingsList = document.getElementById('bookings-list');
const bookingsMessage = document.getElementById('bookings-message');

const obPhone = document.getElementById('ob-phone');
const obPhoneCode = document.getElementById('ob-phone-code');
const obGoal = document.getElementById('ob-goal');
const obFocusChips = document.getElementById('ob-focus-chips');
const obWorkNature = document.getElementById('ob-work-nature');
const obActivityRows = document.getElementById('ob-activity-rows');
const obWorkNatureRows = document.getElementById('ob-work-nature-rows');
const obTrainingDays = document.getElementById('ob-training-days');
const obTrainingDaysRows = document.getElementById('ob-training-days-rows');
const obSleepTime = document.getElementById('ob-sleep-time');
const obWakeTime = document.getElementById('ob-wake-time');
const obSleepQuality = document.getElementById('ob-sleep-quality');
const obSleepHours = document.getElementById('ob-sleep-hours');
const obSleepHoursRows = document.getElementById('ob-sleep-hours-rows');
const obSleepBlocks = document.getElementById('ob-sleep-blocks');
const obSleepBlocksRows = document.getElementById('ob-sleep-blocks-rows');
const obSleepQualityRows = document.getElementById('ob-sleep-quality-rows');
const obMealsPerDay = document.getElementById('ob-meals-per-day');
const obMealsPerDayRows = document.getElementById('ob-meals-per-day-rows');
const obFirstMealTime = document.getElementById('ob-first-meal-time');
const obLastMealTime = document.getElementById('ob-last-meal-time');
const obPainFlag = document.getElementById('ob-pain-flag');
const obPainNote = document.getElementById('ob-pain-note');

const injuryScreen = document.getElementById('injury-screen');
const injuryPartsChips = document.getElementById('injury-parts-chips');
const injuryDesc = document.getElementById('injury-desc');
const injuryScanLabel = document.querySelector('#injury-scan-label span');
const injuryScan = document.getElementById('injury-scan');
const injuryScanBox = document.getElementById('injury-scan-box');
const injuryScanPreview = document.getElementById('injury-scan-preview');
const injuryMessage = document.getElementById('injury-message');
const injuryHistoryList = document.getElementById('injury-history-list');

let classes = [];
let currentClass = null;
let currentProviderEmail = '';
let currentProviderSpecialty = '';
// دلوقتي المتخصص ممكن يكون له أكتر من تخصص مع بعض (مثلاً مدرب + أخصائي تغذية) —
// currentProviderSpecialties هي القايمة الكاملة، وcurrentProviderSpecialty بتفضل
// "التخصص الأساسي" (أول واحد) عشان الأماكن اللي محتاجة قيمة واحدة بس (خطط الاشتراك مثلاً)
let currentProviderSpecialties = [];
let currentProviderData = null;

/*
 * ============ فتح وقفل المكتبات ============
 * صاحب المنصة يقدر يقفل أي مكتبة على أي متخصص لحد ما يتأكد من
 * مستواه. القيمة متخزّنة على مستند المتخصص:
 *   libraryAccess: { exercises: false, food: true, ... }
 * الغياب معناه "مفتوحة" — فالمتخصصين القدام مايتأثروش بالتغيير ده.
 */
const LIBRARY_KEYS = ['exercises', 'food', 'supplements', 'rehab', 'medical'];
let phPickedImage = '';
let onboardingEmail = '';
let onboardingIsNewSignup = false;
/*
 * وضع التعديل: نفس شاشة البيانات بالظبط، بس متملية ببيانات العميل
 * وبترجّعه لشاشته بدل ما تودّيه على اختيار الفريق.
 * السبب إننا مانعملش نسخة تانية من خمستاشر خانة: لو عدّلنا سؤال
 * في التسجيل هيتعدّل في التعديل لوحده، ومفيش حتة تنسى ورا التانية
 */
let onboardingEditMode = false;
/* خطوات الاستمارة — الدوال تحت عند «الاستمارة على خطوات» */
const OB_STEP_COUNT = 20;
/* سطر «أتابع مع طبيب» جوه ملاحظة الصحة */
const OB_DOCTOR_LINE = '• أتابع مع طبيب';
let obStep = 1;
let obPickedImage = '';
let selectedTeam = {};
let obFocus = [];
let selectedInjuryParts = [];
let injuryScanImage = '';
let liveEnabled = localStorage.getItem('adam-live') !== 'off';
let liveUnsub = null;
let progressCache = {};
let clientsCache = [];

let clientActivity = [];

let coachNutrition = emptyNutrition();
let nutDay = todayIndex;
let clientNutrition = emptyNutrition();
let cNutDay = todayIndex;
var accountPauseEmail = '';
var accountPauseWatch = null;
var accountPausePending = false;
var accountPauseAvailable = false;

/* features/nav.js */
runNav();

/* لوحة ADAM+ بتتفتح كـ overlay فوق الشاشة. لو الشاشة اتغيّرت وهي مفتوحة،
 * كانت بتفضل معلّقة فوق الشاشة الجديدة وكلاس ap-lock بيفضل على الـ body
 * فبيمنع السكرول، ومفيش طريق للخروج غير زرار ✕.
 * بنقفلها بأول تغيير شاشة حقيقي (مش كل إعادة رسم) عن طريق زرار الإغلاق نفسه
 * عشان نعدّي على close() بتاعة adam-plus.js اللي بتوقف المشغّل والاختبارات والأدوات. */
let lastShownScreenId = '';

/* تبديل اللغة والصفحة الرئيسية مخفية يترك بطاقاتها (الأسئلة الشائعة…) باللغة القديمة؛ نعيد رسمها عند ظهورها */
var welcomeLangDirty = false;

function ensureRoleLogout(screenEl, id) {
  if (!screenEl || document.getElementById(id)) return;
  var box = document.createElement('div');
  box.className = 'add-box account-action';
  box.id = id;
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'link';
  b.setAttribute('data-t', 'logout');
  b.textContent = t('logout');
  b.addEventListener('click', function () {
    if (!confirmSignOut()) return;
    onboardingEditMode = false;
    stopNotifListener();
    brandCall('reset');
    closeSessionOverlays();
    signOut(auth);
  });
  box.appendChild(b);
  screenEl.appendChild(box);
}

function showScreen(screen) {
  /* حارس الصلاحية لازم يكون قبل أي إظهار/إخفاء: لوحة التحكم للأدمن بس. */
  if (screen && screen.id === 'admin-panel-screen' && !isFullAdminAccount() && !isOwnerEmailNow()) screen = document.getElementById('client-screen');
  if (accountPauseEmail && auth.currentUser && screen.id !== 'account-paused-screen') screen = document.getElementById('account-paused-screen');
  const shownId = (screen && screen.id) || '';
  if (shownId && lastShownScreenId && shownId !== lastShownScreenId) closeAdamPlusPanel();
  if (shownId && shownId !== lastShownScreenId && typeof window.ADAM_ANALYSIS?.close === 'function') window.ADAM_ANALYSIS.close({ soft: true });
  if (shownId) lastShownScreenId = shownId;
  [welcomeScreen, trialEndedScreen, loginScreen, signupScreen, onboardingScreen, teamScreen, injuryScreen, teamViewScreen, medLibraryScreen, bookingsScreen, clientsScreen, clearanceScreen, adherenceScreen, classesScreen, classDetailScreen, providersScreen, providerHomeScreen, coachScreen, libraryScreen, mylibScreen, foodScreen, supplementsScreen, clientScreen, clientProfileScreen, subscriptionScreen, providerSubscriptionScreen, adminPanelScreen, chatScreen, chatInboxScreen, calculatorsScreen, progressScreen,
   // بالـ id مش بمتغيّر — showScreen بتشتغل قبل ما تعريفاتهم توصل
   document.getElementById('verify-screen'), document.getElementById('load-error-screen'), document.getElementById('client-account-screen'), document.getElementById('account-paused-screen'), document.getElementById('build-screen'), document.getElementById('notif-screen'), document.getElementById('complaints-screen'),
   document.getElementById('squads-screen'), document.getElementById('squad-screen'), document.getElementById('plan-screen'), document.getElementById('hub-screen'), document.getElementById('company-home-screen')].forEach(function (s) {
    if (s) s.classList.add('hidden');
  });
  screen.classList.remove('hidden');
  /* صف خروج للمدرب (شاشة عملائي) وللإدارة (لوحة التحكم) — كل واحد في شاشته */
  if (screen && screen.id === 'admin-panel-screen') ensureRoleLogout(screen, 'admin-logout');
  if (screen && screen.id === 'clients-screen') {
    try { if (!isFullAdminAccount()) ensureRoleLogout(screen, 'coach-logout'); } catch (e) { /* قبل ما الحساب يتحمّل */ }
  }
  /* فخ تسجيل الخروج: #logout-btn بقى جوّه شاشة حساب العميل بس، فالشاشات دي
     كانت بتسيب المسجّل محبوس من غير أي طريقة يخرج. كل واحدة بتاخد صف خروج
     في آخرها (ensureRoleLogout بتتخطى لو موجود، فمفيش تكرار). */
  if (screen && LOGOUT_ON_SCREENS.indexOf(screen.id) !== -1) ensureRoleLogout(screen, screen.id + '-logout');
  if (screen === welcomeScreen && welcomeLangDirty) {
    welcomeLangDirty = false;
    [function () { renderWelcomePillarDetail(currentWelcomePillar); }, renderWelcomeFaq, renderAudienceDeck, fillProviderApplySpecialtySelect]
      .forEach(function (fn) { try { fn(); } catch (e) { /* اختياري */ } });
  }
  if (screen && screen.id === 'injury-screen') injuryMapAttach();
  if (previewMode && screen !== clientScreen) { previewMode = false; personalMode = false; paintPreviewBar(); }
  paintNotifBell(screen);
  /* تسجيل الخروج وحذف الحساب اتنقلوا جوّه شاشة إعدادات الحساب نفسها،
     فمش محتاجين toggle هنا — الشاشة اللي بتظهر وبتختفي هي اللي بتحكم فيهم. */
  const delAccBtn = document.getElementById('delete-account-btn');
  if (delAccBtn) delAccBtn.classList.toggle('hidden', !(auth && auth.currentUser));
  const expDataBtn = document.getElementById('export-data-btn');
  if (expDataBtn) expDataBtn.classList.toggle('hidden', !(auth && auth.currentUser));
  // الزرار الثابت تحت بيظهر بعد ما زرار الهيرو يعدّي بس — قبل كده
  // بيبقى تكرار لزرار ظاهر قدام عين الزائر أصلًا
  welcomeStickyCta.classList.add('hidden');
  // شريط العميل يفضل ظاهر في متابعته هو، من غير إظهاره للمدرب على متابعة العميل.
  const appbarEl = document.getElementById('client-appbar');
  const isOwnProgress = screen === progressScreen && progressReturnScreen === clientScreen &&
    !!clientEmail && progressTargetEmail === clientEmail;
  document.body.classList.toggle('on-client', screen === clientScreen);
  document.body.classList.toggle('on-progress', screen === progressScreen);
  if (appbarEl) syncAppbar(screen, isOwnProgress);
  /* جارد الـlayout (adam-layout-guard.js) بيتنادى مع كل شاشة — مش بس لما الـbody يتغيّر،
     لأن الشاشات بتتبدّل بكلاس hidden ومش كل تبديل بيزوّد عقدة في الـbody. */
  try { if (window.ADAM_LAYOUT_GUARD && window.ADAM_LAYOUT_GUARD.apply) window.ADAM_LAYOUT_GUARD.apply(); } catch (e) { /* الملف مش محمّل */ }
  window.ADAM_DOCK?.refresh();
  document.body.classList.toggle('on-welcome', screen === welcomeScreen);
  if (screen === welcomeScreen) updateStickyCta();
  // نقفل الاشتراك اللحظي أول ما نسيب شاشة الكلاس عشان الاستهلاك
  if (screen !== classDetailScreen && typeof stopLive === 'function') stopLive();
  // ونقفل اشتراك الشات اللحظي أول ما نسيب شاشة الشات عشان الاستهلاك
  if (screen !== chatScreen && typeof stopChatListener === 'function') stopChatListener();
  let navMode = '';
  if (screen === clientScreen) { try { navMode = clientMode; } catch (e) { navMode = ''; } }
  navRecord(screen, navMode);
  window.scrollTo(0, 0);
}

/* features/auth-account.js */
runAuthAccount1();

/* ============================ الدخول ============================ */

const loginMessage = document.getElementById('login-message');

/* features/auth-account.js */
runAuthAccount2();

logoutButton.addEventListener('click', function () {
  if (!confirmSignOut()) return;
  // لو كان بيعدّل بروفايله وخرج، الوضع ما يفضلش متعلّق لحد بعده
  onboardingEditMode = false;
  clearNativeWidget();
  stopNotifListener();
  brandCall('reset');
  closeSessionOverlays();
  signOut(auth);
});

/* features/auth-account.js */
runAuthAccount3();

delAccountButton.addEventListener('click', function () {
  const user = auth.currentUser;
  if (!user || !user.email) return;
  const email = user.email.toLowerCase();
  if (document.getElementById('delacc-overlay')) return;

  const ov = document.createElement('div');
  ov.id = 'delacc-overlay';
  ov.className = 'st-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  const box = document.createElement('div');
  box.className = 'st-inner';
  const node = function (tag, cls, text) { const n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; };
  const top = node('div', 'st-top'); top.appendChild(node('span', 'st-brand', 'ADAM'));
  const artImg = node('img', 'st-pic');
  artImg.src = 'assets/c/acc-delacc' + (injuryMapSex() === 'female' ? '-f' : '') + '.webp';
  artImg.alt = '';
  const h = node('h2', 'st-h', t('delacc_title'));
  const fem = lang !== 'en' && injuryMapSex() === 'female';
  const subline = node('p', 'st-sub', t('delacc_sub'));
  const warn = node('p', 'st-text', fem ? 'سيُحذف ملفك وسجل تمرينك وأكلك ومحادثاتك وحجوزاتك. إذا أردتِ العودة لاحقًا اختاري «إيقاف مؤقت».' : t('delacc_warn'));
  const ack = node('button', 'st-chip', t('delacc_ack')); ack.type = 'button'; ack.id = 'delacc-ack'; ack.setAttribute('aria-pressed', 'false');
  const lbl = node('label', 'st-field', t('delacc_type') + ' ' + email); lbl.hidden = true;
  const inp = document.createElement('input'); inp.type = 'email'; inp.autocomplete = 'off'; inp.dir = 'ltr'; inp.placeholder = email;
  lbl.appendChild(inp);
  const msg = node('p', 'message');
  const go = document.createElement('button'); go.type = 'button'; go.className = 'delete'; go.textContent = fem ? 'احذفي نهائيًا' : t('delacc_confirm'); go.disabled = true;
  const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'secondary'; cancel.textContent = t('st_back');
  const acts = node('div', 'st-actions'); acts.append(go, cancel);
  box.append(top, h, subline, artImg, warn, ack, lbl, msg, acts);
  ov.appendChild(box);
  document.body.appendChild(ov);
  const gate = function () { go.disabled = !(ack.classList.contains('on') && inp.value.trim().toLowerCase() === email); };
  ack.addEventListener('click', function () {
    const on = !ack.classList.contains('on');
    ack.classList.toggle('on', on); ack.setAttribute('aria-pressed', String(on));
    lbl.hidden = !on; gate();
    if (on) { inp.focus(); lbl.scrollIntoView({ block: 'nearest' }); }
  });

  const close = function () { ov.remove(); };
  cancel.addEventListener('click', close);
  inp.addEventListener('input', gate);

  go.addEventListener('click', async function () {
    if (inp.value.trim().toLowerCase() !== email) return;
    if (email === COACH_EMAIL.toLowerCase() || currentProviderEmail) { msg.textContent = t('delacc_provider'); return; }
    go.disabled = true; cancel.disabled = true; msg.textContent = t('delacc_working');
    try {
      // فايربيز بيرفض مسح الحساب لو الدخول قديم، فنتأكد قبل ما نمسح أي بيانات
      const tok = await user.getIdTokenResult(true);
      const authTime = new Date(tok.claims.auth_time ? tok.claims.auth_time * 1000 : tok.authTime).getTime();
      if (Date.now() - authTime > 4 * 60 * 1000) { msg.textContent = t('delacc_relogin'); cancel.disabled = false; return; }
      // Strava: نلغي الربط قبل أي حاجة (ده على السيرفر، مش في الداتابيز)
      try { await scriptCall('strava_disconnect'); } catch (e) { /* مش مربوط */ }
      const failed = await wipeOwnAccount(email);
      if (failed) { msg.textContent = t('delacc_partial'); cancel.disabled = false; return; }
      // باقي اللي العميل مايقدرش يمسحه بنفسه (الملفات المرفوعة، المحادثات المباشرة،
      // سجلات الفرق والجيم): السيرفر يرمي الملفات ويبلّغ الإدارة تمسح الباقي.
      // لازم قبل مسح حساب الدخول عشان التوكن لسه شغال
      try { await scriptCall('account_purge'); } catch (e) { /* الإدارة بتتابع */ }
      try {
        await user.delete();
      } catch (authError) {
        // البيانات اتمسحت خلاص لكن حساب الدخول لسه موجود: نقول الحقيقة
        msg.textContent = (authError && authError.code === 'auth/requires-recent-login') ? t('delacc_auth_relogin') : t('delacc_auth_failed');
        cancel.disabled = false;
        return;
      }
      onboardingEditMode = false;
      clearNativeWidget();
      stopNotifListener();
      brandCall('reset');
      try { await signOut(auth); } catch (e) { /* خلاص اتمسح */ }
      close();
      location.reload();
    } catch (error) {
      msg.textContent = (error && error.code === 'auth/requires-recent-login') ? t('delacc_relogin') : t('delacc_partial');
      cancel.disabled = false;
    }
  });
});

/* Account pause changes only the state flag on the existing client. */
function paintAccountPaused(email) {
  accountPauseEmail = email;
  document.getElementById('account-pause-dialog').close();
  stopNotifListener();
  const resume = document.getElementById('account-pause-resume');
  resume.disabled = false;
  document.getElementById('account-pause-resume-status').textContent = '';
  showScreen(document.getElementById('account-paused-screen'));
  document.getElementById('account-paused-title').focus();
}

function clearAccountPauseWatch() {
  if (accountPauseWatch) accountPauseWatch();
  accountPauseWatch = null;
}

function watchOwnAccountPause(email, seq) {
  clearAccountPauseWatch();
  accountPauseWatch = onSnapshot(doc(db, 'clients', email), function (snap) {
    if (seq !== routeSeq || accountPausePending || snap.metadata.hasPendingWrites || snap.metadata.fromCache || !snap.exists()) return;
    if (snap.data().accountPaused === true) {
      if (accountPauseEmail !== email) paintAccountPaused(email);
    } else if (accountPauseEmail === email) {
      accountPauseEmail = '';
      routeUser(auth.currentUser);
    }
  }, function () { /* Re-read on the next sign-in if the live listener is unavailable. */ });
}

/* features/auth-account.js */
runAuthAccount4();

async function changeOwnAccountPause(paused) {
  const user = auth.currentUser;
  if (!user || !user.email || !accountPauseAvailable || currentProviderEmail || previewMode || accountPausePending) return;
  const email = user.email.toLowerCase();
  if (paused ? (!accountPauseDialog.open || accountPauseEmail) : accountPauseEmail !== email) return;
  const msg = paused ? accountPauseStatus : accountPauseResumeStatus;
  const btn = paused ? accountPauseConfirm : accountPauseResume;
  accountPausePending = true;
  btn.disabled = true;
  accountPauseCancel.disabled = true;
  msg.textContent = t('pause_status_pending');
  try {
    if (navigator.onLine === false) throw new Error('offline');
    await updateDoc(doc(db, 'clients', email), { accountPaused: paused });
  } catch (error) {
    msg.textContent = t('pause_status_failed');
    return;
  } finally {
    accountPausePending = false;
    btn.disabled = false;
    accountPauseCancel.disabled = false;
  }
  if (auth.currentUser !== user) return;
  msg.textContent = '';
  if (paused) {
    paintAccountPaused(email);
  } else {
    accountPauseEmail = '';
    showRouteLoading();
    try { await routeUser(user); } finally { hideRouteLoading(); }
  }
}
var routeSeq = 0;

/* features/auth-account.js */
runAuthAccount5();

async function routeUser(user) {
  clearAccountPauseWatch();
  accountPauseAvailable = false;
  document.getElementById('client-account-open').classList.add('hidden');
  if (!user) {
    routeSeq++;
    accountPauseEmail = '';
    accountPauseDialog.close();
    currentProviderEmail = '';
    currentProviderSpecialty = '';
    currentProviderSpecialties = [];
    currentProviderData = null;
    stopNotifListener();
    brandCall('reset');
    showScreen(welcomeScreen);
    return;
  }

  const email = user.email.toLowerCase();
  const mySeq = ++routeSeq;
  if (accountPauseEmail !== email) accountPauseEmail = '';
  upsertUserRegistry(user);

  /* قراءة مستند العميل بتبدأ دلوقتي بالتوازي مع قراءة المتخصص (بدل ما تستنى لحد ما الأولى تخلص) = أسرع في الدخول.
     النتيجة بتتحفظ سواء نجحت أو فشلت، عشان ماتطلعش أخطاء غير متعالجة لو المستخدم متخصص */
  const clientRead = readWithRetry(function () { return withReadTimeout(getDoc(doc(db, 'clients', email)), 45000); }, 2).then(function (d) { return { d: d }; }, function (e) { return { e: e }; });

  let providerDoc = null;
  let providerReadFailed = false;
  let providerReadError = null;
  try {
    providerDoc = await readWithRetry(function () { return withReadTimeout(getDoc(doc(db, 'providers', email)), 45000); }, 2);
  } catch (error) {
    providerDoc = null;
    providerReadFailed = true;
    providerReadError = error;
  }
  if (mySeq !== routeSeq) return;
  /* فشل قراءة المتخصص مش معناه «عميل جديد». الاستثناء: إيميل مش مؤكد ورفض صلاحية = مسار التأكيد */
  if (providerReadFailed && !(providerReadError && providerReadError.code === 'permission-denied')) {
    showLoadError(); return;
  }

  const providerData = (providerDoc && providerDoc.exists()) ? providerDoc.data() : null;
  // حساب المدرب القديم قبل نظام المتخصصين — لسه شغال لو مش متسجل في providers
  const isLegacyCoach = !providerData && (email === COACH_EMAIL.toLowerCase());

  // الكوتش الأساسي (صاحب المنصة) منيع من الإيقاف عشان محدش يقفل حسابه بالغلط
  if (!isLegacyCoach && providerData && providerData.accessOverride && providerData.accessOverride.blocked) {
    showAccessLocked('provider');
    return;
  }

  const loginSpecs = providerData ? providerSpecialties(providerData) : [];

  /*
   * المتخصص لازم يكون مأكد إيميله — قاعدة الأمان مابقتش تعترف بمتخصص
   * إيميله مش متأكد، عشان محدش يعمل حساب بإيميل متخصص اتضاف ولسه
   * ماسجلش ويدخل على بيانات العملاء. صاحب المنصة مستثنى (حسابه موجود
   * أصلًا ومحدش يقدر يعمل حساب تاني بإيميله)
   */
  if (providerData && user.emailVerified === false && email !== COACH_EMAIL.toLowerCase()) {
    showVerifyScreen(user);
    return;
  }

  if (isLegacyCoach || loginSpecs.indexOf('coach') !== -1) {
    currentProviderEmail = email;
    currentProviderSpecialty = 'coach';
    startNotifListener(email);
    currentProviderSpecialties = isLegacyCoach ? ['coach'] : loginSpecs;
    currentProviderData = providerData;
    brandCall('apply', email);
    showScreen(clientsScreen);
    loadClients();
    movePrivateData();
    // مهم: منستدعيش touchProviderActivity هنا لو الكوتش ده "قديم"
    // (isLegacyCoach) ومفيش مستند providers ليه أصلاً — لأنها بتعمل
    // setDoc({merge:true}) وهتنشئ مستند providers/{الإيميل} بحقل
    // lastActiveAt بس من غير specialty، وده هيبوّظ isLegacyCoach في
    // أول تسجيل دخول جاي (لأنها بتتحسب من !providerData) ويحوّل صاحب
    // المنصة لمتخصص من غير تخصص. لو المستند موجود فعلاً (كوتش تاني
    // مُضاف بتخصص coach) فالتحديث آمن عادي
    if (providerData) touchProviderActivity(email);
  } else if (providerData) {
    currentProviderEmail = email;
    currentProviderSpecialties = loginSpecs;
    currentProviderSpecialty = loginSpecs[0] || '';
    startNotifListener(email);
    currentProviderData = providerData;
    brandCall('apply', email);
    showScreen(clientsScreen);
    loadClients();
    movePrivateData();
    touchProviderActivity(email);
  } else {
    let clientDoc = null;
    const clientRes = await clientRead;
    if (mySeq !== routeSeq) return;
    if (clientRes.e) {
      const error = clientRes.e;
      clientDoc = null;
      /* مستند اتعمل له من مدرب قبل ما يسجّل = لازم يأكد إيميله الأول */
      if (user.emailVerified === false && error && error.code === 'permission-denied') {
        showVerifyScreen(user);
        return;
      }
      /* أي فشل قراءة تاني = حالة مجهولة، مش حساب جديد */
      showLoadError();
      return;
    } else {
      clientDoc = clientRes.d;
    }

    const clientData = (clientDoc && clientDoc.exists()) ? clientDoc.data() : null;

    /*
     * تأكيد الإيميل: الحسابات الجديدة بس. العملاء القدام اللي كملوا
     * بياناتهم قبل كده مش هيتقفلوا — مفيش حد هيصحى يلاقي نفسه برّه
     */
    if (needsEmailVerify(user, clientData)) {
      showVerifyScreen(user);
      return;
    }
    accountPauseAvailable = !!(clientData && clientData.onboarded && !providerReadFailed);
    document.getElementById('client-account-open').classList.toggle('hidden', !accountPauseAvailable);
    if (accountPauseAvailable) {
      watchOwnAccountPause(email, mySeq);
      if (clientData.accountPaused === true) {
        paintAccountPaused(email);
        return;
      }
    }
    accountPauseEmail = '';
    startNotifListener(email);
    if (verifyPending(user, clientData)) verifySoftStart(user);
    else renderVerifyBanner(user);

    /* حساب الشركة (جيم / نادٍ / متجر) ليس عميلًا: لا يظهر له استبيان العميل.
       لوحة الشركة (company-store.js) تفتح فوق الصفحة الرئيسية */
    if (!clientData) {
      let isCompany = false;
      try {
        const cs = await withReadTimeout(getDoc(doc(db, 'companies', email)), 15000);
        isCompany = !!(cs && cs.exists() && cs.data().active === true);
      } catch (e) { isCompany = false; }
      if (mySeq !== routeSeq) return;
      /* حساب الشركة مش عميل ومش زائر: بيفتح على شاشته هو، مش على صفحة التسويق.
         لوحة الشركة نفسها (company-store.js) بتفتح فوقها أوتوماتيك. */
      if (isCompany) { showScreen(companyHomeScreen()); return; }
    }

    if (!clientData || !clientData.onboarded) {
      onboardingEmail = email;
      // مفيش مستند عميل خالص لسه = حساب اتعمل لوحده من صفحة التعريف، مش كوتش ضايفه
      onboardingIsNewSignup = !clientData;
      onboardingEditMode = false;
      await loadClientHealth(email);
      showScreen(onboardingScreen);
      prefillOnboarding(clientData);
      obResetSteps();
    } else if (isAccessBlocked(clientData)) {
      showAccessLocked('blocked', email);
    } else if (clientData.trialStartedAt && isTrialExpired(clientData) && !accessOverrideActive(clientData)) {
      showAccessLocked('trial', email);
    } else {
      showScreen(clientScreen);
      renderTrialBanner(clientData);
      /* بيانات العميل اللي قريناها هنا بتتحط على طول: الاسم والتحية وكارت أول أسبوع
         مايستنوش قراية تانية لنفس المستند (كانت أحيانًا بترجع فاضية فالتحية تبقى "أهلًا بيك") */
      clientSeed = { email: email, data: clientData };
      clientName = clientData.name || '';
      clientRecord = clientData;
      /* صور شريط الأقسام حسب جنس العميل */
      document.body.dataset.adamSex = /^f/i.test(clientData.gender || '') ? 'f' : 'm';
      loadClient(email);
    }
  }
  refreshPushSilently();
}

/* features/coach-home.js */
runCoachHome1();
const clientsMessage = document.getElementById('clients-message');

/* features/coach-home.js */
runCoachHome2();
var clientsAll = [];
var clientsShown = 12;
var clientsFilter = 'all';

function renderClientsChips() {
  const box = document.getElementById('clients-chips');
  if (!box) return;
  box.innerHTML = '';
  const only = clientsScreen.classList.contains('cl-only');
  if (!only && clientsFilter === 'stopped') clientsFilter = 'all';
  if (clientsAll.length < 6 && !only) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  const newCut = dateStamp(new Date(Date.now() - 14 * 86400000));
  const chips = [
    { key: 'all', label: t('cl_f_all'), n: clientsAll.length },
    { key: 'injury', label: t('cl_f_injury'), n: clientsAll.filter(function (c) { return c.injury > 0; }).length },
    { key: 'new', label: t('cl_f_new'), n: clientsAll.filter(function (c) { return c.createdAt && c.createdAt.slice(0, 10) >= newCut; }).length }
  ];
  const sports = {};
  clientsAll.forEach(function (c) { if (c.sport) sports[c.sport] = (sports[c.sport] || 0) + 1; });
  if (only) {
    chips.length = 0;
    chips.push({ key: 'all', label: t('cl_f_all') }, { key: 'injury', label: t('cl_f_reply') }, { key: 'new', label: t('cl_f_new') }, { key: 'stopped', label: t('cl_f_stopped') });
  }
  Object.keys(sports).sort(function (a, b) { return sports[b] - sports[a]; }).slice(0, 4).forEach(function (sp) {
    if (only || sports[sp] < 2) return;
    chips.push({ key: 'sport:' + sp, label: sportName(sp), n: sports[sp] });
  });
  chips.forEach(function (chip) {
    if (!only && chip.key !== 'all' && !chip.n) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cl-chip' + (clientsFilter === chip.key ? ' on' : '');
    b.setAttribute('data-filter', chip.key);
    b.textContent = only ? chip.label : chip.label + ' · ' + chip.n;
    b.addEventListener('click', function () {
      clientsFilter = chip.key;
      clientsShown = CLIENTS_PAGE;
      renderClientsChips();
      paintClientsList();
    });
    box.appendChild(b);
  });
}

function applyClientsFilter() {
  clientsShown = CLIENTS_PAGE;
  paintClientsList();
}

(function () {
  const more = document.getElementById('clients-more');
  if (more) more.addEventListener('click', function () {
    clientsShown += CLIENTS_PAGE;
    paintClientsList();
  });
})();

/* features/coach-home.js */
runCoachHome3();

function paintCoachDash() {
  renderCoachDash({ clients: clientsAll, email: currentProviderEmail, name: (currentProviderData && currentProviderData.name) || '', today: todayStamp, db: db, t: t, fill: fill });
}

async function loadClients() {
  const fullAccess = isFullCoachRole() || isFullAdminAccount();
  clientsAdminBox.classList.toggle('hidden', !fullAccess);
  teamInvitePaint();
  // كل حساب (مدرب/صاحب منصة/فريق إداري) لازم يقدر يفتح ويعدّل بروفايله
  // الشخصي (صورة، نبذة، شهادات) — مبقاش في داعي نخفي الزرار ده عن حد
  openMyProfileBtn.classList.remove('hidden');
  openBookingsBtn.classList.toggle('hidden', !providerTakesBookings());
  /* زرار الإذن الطبي بيبان للأطباء ولصاحب المنصة بس */
  const clearanceBtn = document.getElementById('open-clearance-btn');
  clearanceBtn.classList.toggle('hidden', !canClearMedical());
  if (canClearMedical()) loadClearanceRequests().catch(function () {});
  openAdminPanelBtn.classList.toggle('hidden', !isFullAdminAccount());
  /* فرق التمرين للمدربين والإدارة */
  /* الفرق لكل المتخصصين: المدرب بيعمل فرق، والباقي بيشوفوا الفرق اللي هما في جهازها الفني */
  document.getElementById('open-squads-btn').classList.remove('hidden');
  document.getElementById('open-hub-btn').classList.remove('hidden');
  if (isFullAdminAccount()) hubLoadCustom().then(renderCoachTiles).catch(function () {});
  openProviderSubscriptionBtn.classList.toggle('hidden', isFullAdminAccount());
  refreshProviderSubBanner();
  if (isFullAdminAccount()) { refreshLeadsBadge(); refreshPendingSpecsBadge(); startJoinWatch(); }

  renderCoachTiles();
  provSocLoad().catch(function () {});
  setTimeout(function () { tourMaybe('provider'); }, 1400);

  clientsList.innerHTML = '';
  clientsMessage.textContent = t('loading');
  try {
    const snapshot = await fetchMyClientDocs();
    /*
     * المدرب يشوف عملاءه، المتخصص يشوف اللي اختاروه في فريقهم،
     * والفريق الإداري يشوف الكل — نفس المنطق المستخدم في لوحة الالتزام
     */
    if (isFullAdminAccount()) { backfillTeamEmails(snapshot.docs).catch(function () {}); syncClientCounts(db, snapshot.docs).catch(function () {}); }
    const mine = filterMyClients(snapshot.docs);

    // خانة البحث مالهاش لازمة لو مفيش عملاء أصلاً
    if (clientsSearch) clientsSearch.classList.toggle('hidden', !mine.length);

    if (!mine.length) {
      clientsAll = [];
      renderClientsChips();
      paintClientsList();
      paintCoachDash();
      clientsMessage.textContent = t(clientsAdminBox.classList.contains('hidden') ? 'no_clients_invite' : 'no_clients');
      showEmptyArt(clientsMessage, 'cabinet', 'clients-empty-art');
      return;
    }
    hideEmptyArt('clients-empty-art');

    /*
     * بلاغات الإصابة كانت بتتعرض جوه شاشة العميل بس، يعني المدرب مكانش
     * يعرف إن في عميل بلّغ غير لما يفتحه هو بنفسه. بنجيب البلاغات اللي
     * لسه محدش راجعها مرة واحدة هنا، ونحط علامة واضحة على سطر العميل
     * في القائمة عشان تبان من غير ما يدوّر.
     */
    let injuryCounts = {};
    try {
      const reportsSnap = await fetchStaffInjuryReports();
      if (isFullAdminAccount()) backfillInjuryStaff(reportsSnap.docs, snapshot.docs).catch(function () {});
      reportsSnap.forEach(function (docSnap) {
        const data = docSnap.data();
        if ((data.status || 'requested') !== 'requested') return;
        if (!data.clientEmail) return;
        injuryCounts[data.clientEmail] = (injuryCounts[data.clientEmail] || 0) + 1;
      });
    } catch (error) {
      injuryCounts = {};
    }

    clientsMessage.textContent = '';
    clientsAll = mine.map(function (clientDoc) {
      const data = clientDoc.data() || {};
      return {
        email: clientDoc.id,
        name: data.name || clientDoc.id,
        sport: data.sport || '',
        gender: data.gender || '',
        dob: data.dob || null,
        photo: (typeof data.photo === 'string' && /^(data:image\/|https:\/\/)/.test(data.photo)) ? data.photo : '',
        injury: injuryCounts[clientDoc.id] || 0,
        lastActiveAt: String(data.lastActiveAt || ''),
        createdAt: String(data.createdAt || data.trialStartedAt || '')
      };
    }).sort(function (a, b) {
      /* اللي عنده إصابة الأول، وبعدين أبجدي */
      if ((b.injury > 0) !== (a.injury > 0)) return b.injury > 0 ? 1 : -1;
      return String(a.name).localeCompare(String(b.name), lang);
    });
    if (!clientsAll.some(function (c) { return clientsFilter === 'all' || clientsFilter === 'injury' || clientsFilter === 'new' || clientsFilter === 'stopped' || clientsFilter === 'sport:' + c.sport; })) clientsFilter = 'all';
    renderClientsChips();
    // لو كان في بحث مكتوب قبل ما القائمة تتحدّث، بيتطبّق على الكل
    paintClientsList();
    paintCoachDash();
  } catch (error) {
    clientsMessage.textContent = problemText(error);
  }
}

/* لوحة الالتزام — قايمة صباح المدرب — في features/adherence.js */
initAdherence({ openChatThread, socMenu, db, t, fill, clientsScreen, adherenceScreen, problemText, showScreen, isFullCoachRole, renderCoachTiles, openCoachScreen, activeHealthItems, healthName, needsClearance, clearanceOk, loadHealthFor, healthIconEl, isFullAdminAccount, fetchStaffInjuryReports, fetchMyClientDocs, getLang: function () { return lang; }, getCurrentProviderEmail: function () { return currentProviderEmail; } });

/* features/coach-home.js */
runCoachHome4();

/* عند فتح شاشة العميل: لو في دعوة محفوظة نسأله مرة واحدة */
async function teamInviteMaybe(email) {
  const inv = teamInviteRead();
  if (!inv || previewMode || !email) return;
  const me = String(email).toLowerCase();
  if (inv.email === me) { teamInviteClear(); return; }
  let pub = null;
  try {
    const snap = await getDoc(doc(db, 'providerPublic', inv.email));
    pub = snap.exists() ? snap.data() : null;
  } catch (error) { return; }
  if (!pub) { teamInviteClear(); return; }
  const specs = providerSpecialties(pub).filter(function (k) { return !!SPECIALTIES[k]; });
  if (!specs.length) { teamInviteClear(); return; }
  const spec = specs.indexOf(inv.as) !== -1 ? inv.as : specs[0];
  if (window.adamIosHidesSpec && window.adamIosHidesSpec(spec)) { teamInviteClear(); return; }
  const name = String(pub.name || inv.email).slice(0, 80);
  const record = clientRecord || {};
  const team = Object.assign({}, record.team || {});
  const curCoach = String(record.coachEmail || '').toLowerCase();
  const already = spec === 'coach' ? curCoach === inv.email : String(team[spec] || '').toLowerCase() === inv.email;
  if (already) {
    teamInviteClear();
    setStatusMessage(progress, fill('tj_already', { name: name }), 'success');
    return;
  }
  let oldEmail = spec === 'coach' ? curCoach : String(team[spec] || '').toLowerCase();
  if (spec === 'coach' && oldEmail === String(COACH_EMAIL).toLowerCase()) oldEmail = '';
  let oldName = '';
  if (oldEmail) {
    try {
      const o = await getDoc(doc(db, 'providerPublic', oldEmail));
      oldName = (o.exists() && o.data().name) || oldEmail;
    } catch (error) { oldName = oldEmail; }
  }
  /* ننتظر حتى تُغلق الجولة التعريفية وورقة سؤال اليوم: طبقة واحدة في المرة */
  for (let i = 0; i < 400 && teamInviteOverlayBusy(); i++) {
    await new Promise(function (r) { setTimeout(r, 1500); });
    if (clientEmail !== email) return;
  }
  if (clientEmail !== email || document.getElementById('team-join-sheet')) return;
  teamInviteStyle();
  const specLabel = specialtyName(spec, lang);
  const sheet = document.createElement('div');
  sheet.id = 'team-join-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-labelledby', 'tj-title');
  const box = document.createElement('div');
  box.className = 'tj-box';
  const head = document.createElement('div');
  head.className = 'tj-head';
  const ph = document.createElement('img');
  ph.className = 'tj-photo';
  ph.alt = '';
  if (/^(data:image\/|https:\/\/)/.test(String(pub.photo || ''))) ph.src = pub.photo;
  else ph.src = (window.__PI_BASE || '') + 'icons-t/team.webp';
  ph.addEventListener('error', function () { ph.style.visibility = 'hidden'; });
  head.appendChild(ph);
  const ht = document.createElement('h3');
  ht.id = 'tj-title';
  ht.textContent = t('tj_title');
  head.appendChild(ht);
  box.appendChild(head);
  const b1 = document.createElement('p');
  b1.textContent = fill('tj_body', { name: name, spec: specLabel });
  box.appendChild(b1);
  if (oldEmail) {
    const b2 = document.createElement('p');
    b2.textContent = fill('tj_replace', { old: oldName, spec: specLabel });
    box.appendChild(b2);
  }
  const b3 = document.createElement('p');
  b3.className = 'tj-note';
  b3.textContent = t('tj_access');
  box.appendChild(b3);
  const msg = document.createElement('p');
  msg.className = 'tj-note';
  msg.setAttribute('role', 'status');
  box.appendChild(msg);
  const btns = document.createElement('div');
  btns.className = 'tj-btns';
  const yes = document.createElement('button');
  yes.type = 'button';
  yes.className = 'primary';
  yes.textContent = t('tj_yes');
  const no = document.createElement('button');
  no.type = 'button';
  no.className = 'secondary';
  no.textContent = t('tj_no');
  btns.appendChild(yes);
  btns.appendChild(no);
  box.appendChild(btns);
  sheet.appendChild(box);
  function close() { sheet.remove(); }
  no.addEventListener('click', function () { teamInviteClear(); close(); });
  yes.addEventListener('click', async function () {
    yes.disabled = true; no.disabled = true;
    msg.textContent = t('saving');
    try {
      const fresh = await getDoc(doc(db, 'clients', me));
      const data = fresh.exists() ? fresh.data() : {};
      const nextTeam = Object.assign({}, data.team || {});
      const payload = {};
      if (spec === 'coach') {
        payload.coachEmail = inv.email;
        nextTeam.coach = inv.email;
      } else {
        nextTeam[spec] = inv.email;
      }
      payload['team.' + spec] = inv.email;
      const all = teamListOf(nextTeam);
      const coachNow = String(payload.coachEmail || data.coachEmail || '').toLowerCase();
      if (coachNow && all.indexOf(coachNow) === -1) all.push(coachNow);
      payload.teamEmails = all.sort();
      await updateDoc(doc(db, 'clients', me), payload);
      clientRecord = Object.assign({}, clientRecord || {}, { team: nextTeam, teamEmails: payload.teamEmails }, payload.coachEmail ? { coachEmail: payload.coachEmail } : {});
      delete clientRecord['team.' + spec];
      teamInviteClear();
      notify(inv.email, 'team_join', {
        target: 'client', about: me, aboutName: clientName || '',
        params: function () { return { name: clientName || me, spec: specialtyName(spec, lang) }; }
      });
      close();
      setStatusMessage(progress, fill('tj_done', { name: name }), 'success');
      loadClientConsultTeam().then(fillClientConsultProviders).catch(function () {});
    } catch (error) {
      yes.disabled = false; no.disabled = false;
      msg.textContent = t('tj_failed');
      console.error('team invite:', error);
    }
  });
  document.body.appendChild(sheet);
  yes.focus();
}

/* ============================ معاينة الصورة ============================ */

const lightbox = document.getElementById('lightbox');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxImages = document.getElementById('lightbox-images');

/* features/media-preview.js */
runMediaPreview();

const EX_TAG_ICON_REST = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15.5 14"></polyline></svg>';
const EX_TAG_ICON_LOAD = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="9" width="3" height="6" rx="1"></rect><rect x="19" y="9" width="3" height="6" rx="1"></rect><line x1="5" y1="12" x2="19" y2="12"></line><rect x="6" y="7" width="2.5" height="10" rx="1"></rect><rect x="15.5" y="7" width="2.5" height="10" rx="1"></rect></svg>';
const EX_TAG_ICON_TEMPO = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h10"></path><path d="M7 20.5h10"></path><path d="M8 3.5c0 4.3 3 5.3 4 7 1-1.7 4-2.7 4-7"></path><path d="M8 20.5c0-4.3 3-5.3 4-7 1 1.7 4 2.7 4 7"></path></svg>';

/* ============================ شاشة المدرب ============================ */

let coachWeek = emptyWeek();
let coachRehab = emptyRehab();
let coachDay = todayIndex;
/* الحصة المفتوحة في اليوم: 0 = الأولى (اليوم نفسه)، 1 و 2 = extraSessions */
let coachSession = 0;
let currentClient = '';
let currentClientName = '';
let currentClientSport = '';
let coachMode = 'training';

const coachTitle = document.getElementById('coach-title');

/* features/coach-program.js */
runCoachProgram1();
const coachMessage = document.getElementById('coach-message');

/* features/coach-program.js */
runCoachProgram2();
const targetSection = document.getElementById('target-section');

const coachMuscle = document.getElementById('coach-muscle');

/* features/coach-program.js */
runCoachProgram3();
const tabTraining = document.getElementById('tab-training');

/* features/coach-program.js */
runCoachProgram4();
const tabInjuriesBadge = document.getElementById('tab-injuries-badge');
const coachInjuriesList = document.getElementById('coach-injuries-list');
const coachInjuriesMessage = document.getElementById('coach-injuries-message');

/* features/coach-program.js */
runCoachProgram5();
const consultPanel = document.getElementById('consult-panel');

/* features/coach-program.js */
runCoachProgram6();

function setCoachMode(mode) {
  coachMode = mode;
  trainingPanel.classList.toggle('hidden', mode !== 'training');
  rehabPanel.classList.toggle('hidden', mode !== 'rehab');
  nutritionPanel.classList.toggle('hidden', mode !== 'nutrition');
  injuriesPanel.classList.toggle('hidden', mode !== 'injuries');
  consultPanel.classList.toggle('hidden', mode !== 'consult');
  const physioPanelEl = document.getElementById('physio-panel');
  if (physioPanelEl) physioPanelEl.classList.toggle('hidden', mode !== 'physio');
  const tabPhysioEl = document.getElementById('tab-physio');
  if (tabPhysioEl) tabPhysioEl.classList.toggle('active', mode === 'physio');
  tabTraining.classList.toggle('active', mode === 'training');
  tabRehab.classList.toggle('active', mode === 'rehab');
  tabNutrition.classList.toggle('active', mode === 'nutrition');
  tabInjuries.classList.toggle('active', mode === 'injuries');
  tabConsult.classList.toggle('active', mode === 'consult');
  coachMessage.textContent = '';
  advisorPlace(mode);
  window.scrollTo(0, 0);
}

async function openCoachScreen(email, name, sport) {
  resetSelfMode();
  currentClient = email;
  currentClientName = name;
  currentClientSport = sport || '';
  coachTitle.textContent = fill('program_of', { name: name });
  coachBasicsData = null;
  renderCoachBasics();
  coachMessage.textContent = t('loading');
  showScreen(coachScreen);
  openClientFile(email, name);
  const defaultMode = applyCoachScopeTabs();
  // المكتبات المقفولة بتبان مقفولة على الزرار نفسه، مش بس لما يدوس
  applyLibraryLock(document.getElementById('open-library-btn'), 'exercises');
  applyLibraryLock(document.getElementById('open-library-all-btn'), 'exercises');
  applyLibraryLock(document.getElementById('open-mylib-btn'), 'exercises');
  applyLibraryLock(document.getElementById('open-food-btn'), 'food');
  applyLibraryLock(document.getElementById('open-supplements-btn'), 'supplements');
  applyLibraryLock(document.getElementById('apply-template-btn'), 'rehab');
  setCoachMode(defaultMode);
  physioReset();
  if (defaultMode === 'injuries') loadCoachInjuryReports();
  if (defaultMode === 'consult') loadCoachConsultNotes();

  try {
    const workoutDoc = await getDoc(doc(db, 'workouts', email));
    coachWeek = normalizeWeek(workoutDoc.exists() ? workoutDoc.data().week : null);
    playlistFill('coach', workoutDoc.exists() ? workoutDoc.data().playlist : '');

    const rehabDoc = await getDoc(doc(db, 'rehab', email));
    coachRehab = normalizeRehab(rehabDoc.exists() ? rehabDoc.data() : null);
    rehabPhotosLoad(email);

    const nutritionDoc = await getDoc(doc(db, 'nutrition', email));
    coachNutrition = normalizeNutrition(nutritionDoc.exists() ? nutritionDoc.data() : null);

    /* العلاج الطبيعي — لو القواعد لسه ماتنشرتش بيرجع فاضي ومابيوقفش الشاشة */
    await physioLoadCoach(email);

    /* الحالة الصحية قبل أي حاجة — المدرب لازم يشوفها قبل ما يكتب حرف */
    coachHealth = await loadHealthFor(email);
    renderCoachHealth();

    /* لو العميل مش متابع معاك القواعد بترفض — الشاشة تكمل من غير البيانات الأساسية */
    const basicsDoc = await getDoc(doc(db, 'clients', email)).catch(function () { return null; });
    coachBasicsData = (basicsDoc && basicsDoc.exists()) ? basicsDoc.data() : null;
    renderCoachBasics();

    coachDay = todayIndex;
    coachSession = 0;
    nutDay = todayIndex;
    fillSectionPicker();
    fillBodyParts();
    setReportedInjury(null);
    fetchClientInjuryReports(email).then(function (reports) { if (email === currentClient) setReportedInjury(reports[0]); }).catch(function () {});
    fillSportSelect(coachSport, true);
    fillCoachMuscleSelect();
    coachSport.value = currentClientSport;
    // برامج المدربين بتتحمّل مرة واحدة في الجلسة — بعد كده بنستعمل النسخة
    // اللي في الذاكرة، فمفيش قراءة زيادة كل مرة تفتح عميل
    if (!myTemplatesLoaded) await loadMyTemplates();
    fillSportTemplatePicker();
    showCoachDay();
    showRehab();
    showNutrition();
    if (coachMode === 'physio') physioShow();
    advisorOnClientOpen();
    refreshInjuryBadge(email);
    refreshConsultBadge(email);
    coachMessage.textContent = '';
    fillClientFile(email, name);
    setTimeout(function () { tourMaybe('program'); }, 900);
  } catch (error) {
    coachMessage.textContent = (error && error.code === 'permission-denied') ? t('client_not_assigned') : problemText(error);
  }
}

function showCoachDays() {
  renderDial('coach-ring', 'coach-dc-day', 'coach-dc-sub', coachWeek, coachDay, function (index) {
    saveCurrentDay();
    coachDay = index;
    coachSession = 0;
    showCoachDay();
  });
  coachDialCounts();
}

/* الحاجة اللي المدرب بيعدّل فيها دلوقتي: اليوم نفسه (الحصة الأولى) أو حصة زيادة */
function coachTarget() {
  const day = coachWeek[coachDay];
  if (!day) return { title: '', sections: blankSections() };
  if (coachSession > 0 && day.extraSessions && day.extraSessions[coachSession - 1]) {
    return day.extraSessions[coachSession - 1];
  }
  coachSession = 0;
  return day;
}

/*
 * شريط الحصص فوق عنوان اليوم: الحصة ١ · الحصة ٢ · + حصة
 * ولو العميل كاتب في جدوله إنه بيتمرن أكتر من مرة اليوم ده، بنوريله
 * ده وزرار يقسّم اليوم زيه في دوسة واحدة
 */
function renderCoachSessions() {
  const box = document.getElementById('coach-session-box');
  if (!box) return;
  box.innerHTML = '';
  const day = coachWeek[coachDay];
  if (!day) return;
  const sessions = daySessions(day);
  const multi = sessions.length > 1;
  const planned = clientScheduleForDay(coachBasicsData, coachDay);

  if (planned.length) {
    const hint = document.createElement('p');
    hint.className = 'session-plan-hint';
    hint.textContent = fill('session_client_plan', { s: planned.map(scheduleSessionText).join('  +  ') });
    box.appendChild(hint);
  }

  const bar = document.createElement('div');
  bar.className = 'session-bar';
  if (multi) {
    sessions.forEach(function (session, index) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'session-chip' + (index === coachSession ? ' on' : '');
      chip.dataset.session = String(index);
      const num = document.createElement('span');
      num.className = 'session-num';
      num.textContent = index + 1;
      chip.appendChild(num);
      const label = document.createElement('span');
      label.textContent = sessionLabel(session, index) + (session.time ? ' · ' + prettyTime(session.time) : '');
      chip.appendChild(label);
      const n = dayCount({ sections: session.sections });
      if (n) {
        const count = document.createElement('small');
        count.textContent = n;
        chip.appendChild(count);
      }
      chip.addEventListener('click', function () {
        saveCurrentDay();
        coachSession = index;
        showCoachDay();
      });
      bar.appendChild(chip);
    });
  }
  if (sessions.length < MAX_DAY_SESSIONS && !day.rest) {
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'session-chip add';
    add.id = 'coach-session-add';
    add.textContent = multi ? t('session_add') : t('session_add_first');
    add.addEventListener('click', function () {
      saveCurrentDay();
      if (!day.extraSessions) day.extraSessions = [];
      const index = day.extraSessions.length + 1;
      const fromPlan = planned[index] || null;
      day.extraSessions.push(normalizeSession(fromPlan ? { sport: fromPlan.sport, time: fromPlan.time } : null));
      // أول مرة يقسّم: الحصة الأولى تاخد معاد ونوع أول حصة في جدول العميل
      if (index === 1 && planned[0] && !day.sport && !day.time) {
        day.sport = planned[0].sport;
        day.time = planned[0].time || '';
      }
      coachSession = index;
      showCoachDay();
    });
    bar.appendChild(add);
  }
  if (planned.length > 1 && sessions.length < Math.min(planned.length, MAX_DAY_SESSIONS) && !day.rest) {
    const split = document.createElement('button');
    split.type = 'button';
    split.className = 'session-chip add plan';
    split.id = 'coach-session-split';
    split.textContent = t('session_split_btn');
    split.addEventListener('click', function () {
      saveCurrentDay();
      if (!day.extraSessions) day.extraSessions = [];
      if (!day.sport && !day.time) { day.sport = planned[0].sport; day.time = planned[0].time || ''; }
      for (let i = sessions.length; i < Math.min(planned.length, MAX_DAY_SESSIONS); i++) {
        day.extraSessions.push(normalizeSession({ sport: planned[i].sport, time: planned[i].time }));
      }
      showCoachDay();
    });
    bar.appendChild(split);
  }
  if (bar.childNodes.length) box.appendChild(bar);

  if (!multi) return;

  /* بيانات الحصة المفتوحة: نوعها ومعادها، وزرار مسح للحصص الزيادة */
  const target = coachTarget();
  const meta = document.createElement('div');
  meta.className = 'session-meta';

  const sport = document.createElement('select');
  sport.id = 'coach-session-sport';
  const none = document.createElement('option');
  none.value = '';
  none.textContent = t('session_sport_ph');
  sport.appendChild(none);
  const keys = ['gym'].concat((coachBasicsData && Array.isArray(coachBasicsData.sports)) ? coachBasicsData.sports : []);
  if (target.sport && keys.indexOf(target.sport) === -1) keys.push(target.sport);
  keys.forEach(function (key) {
    if (!key) return;
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = sportName(key) || key;
    sport.appendChild(opt);
  });
  sport.value = target.sport || '';
  sport.addEventListener('change', function () {
    target.sport = sport.value;
    renderCoachSessions();
  });
  meta.appendChild(sport);

  const time = document.createElement('input');
  time.type = 'time';
  time.id = 'coach-session-time';
  time.value = target.time || '';
  time.setAttribute('aria-label', t('session_time'));
  time.addEventListener('change', function () {
    target.time = time.value;
    renderCoachSessions();
  });
  meta.appendChild(time);

  box.appendChild(meta);

  if (coachSession > 0) {
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'link danger session-del';
    del.id = 'coach-session-del';
    del.textContent = t('session_remove');
    del.addEventListener('click', function () {
      const count = dayCount({ sections: target.sections });
      if (count && !del.classList.contains('confirming')) {
        del.classList.add('confirming');
        del.textContent = t('session_remove_confirm');
        return;
      }
      day.extraSessions.splice(coachSession - 1, 1);
      if (!day.extraSessions.length) delete day.extraSessions;
      coachSession = Math.max(0, coachSession - 1);
      showCoachDay();
    });
    box.appendChild(del);
  }
}
const targetPhase = document.getElementById('target-phase');

/* features/coach-program.js */
runCoachProgram7();

document.getElementById('apply-template-btn').addEventListener('click', async function () {
  if (!guardLibrary('rehab', coachMessage)) return;
  const id = templatePick.value;
  if (!id) return;

  const template = REHAB_TEMPLATES.filter(function (item) {
    return item.id === id;
  })[0];
  if (!template) return;

  if (rehabHasContent(coachRehab) && !confirm(t('confirm_template'))) return;

  coachRehab = applyTemplate(template);
  fillBodyParts();
  showRehab();
  coachMessage.textContent = t('template_loaded');

  // نحمّل المكتبة (لو مش محمّلة) وندوّر على صورة لكل تمرين بالاسم الإنجليزي
  coachMessage.textContent = t('matching_images');
  try {
    /* الكتالوج الموحّد الأول — من غير شرط، لأن libraryData بيبدأ
       ب EXERCISE_LIBRARY فكان الشرط بيمنع تحميل الموحّد خالص.
       الدالة cached بـunifiedState فمفيش تكلفة لو محمّل. */
    const okUnified = await loadUnifiedLibrary();
    if (okUnified) {
      await loadCautionIndex();
      applyUnifiedCautions();
    }
    if (!okUnified && !libraryData) {
      const response = await fetch(LIBRARY_URL);
      libraryData = await response.json();
    }
  } catch (error) {
    coachMessage.textContent = t('template_loaded');
    return;
  }

  /*
   * المكتبة بقت محلية ومفيش فيها حقل images، فالمطابقة القديمة بـ findLibraryImage
   * كانت بترجع فاضي دايمًا — يعني تمارين برنامج التأهيل كانت بتتضاف من غير أي صورة.
   * دلوقتي بنربط كل تمرين بصفه في المكتبة بالاسم الإنجليزي وناخد منه صورته
   * (نفس libMediaUrl اللي بتستخدمها كروت المكتبة والبرنامج) ومعرّفه.
   */
  if (!libraryData) await loadUnifiedLibrary();
  /* لو الكتالوج مش موجود خالص، منسيبش المطابقة تقول «٠ من N» —
     ده بيوهم إن التمارين مش في المكتبة وهي أصلًا مش متاحة. */
  if (!libraryData) {
    coachMessage.textContent = lang === 'en'
      ? 'The exercise library is not available right now — the template was added without images or links. Try again in a moment.'
      : 'مكتبة التمارين غير متاحة الآن — أُضيف البرنامج دون صور أو ربط. حاول مرة أخرى بعد لحظة.';
    return;
  }
  await ensureExtraLibrary();
  let matched = 0;
  let totalEx = 0;
  const unmatched = [];
  template.phases.forEach(function (phase, phaseIndex) {
    phase.exercises.forEach(function (source, exIndex) {
      const en = source.name && source.name.en;
      totalEx++;
      const entry = en ? matchLibraryExercise(en) : null;
      if (!entry) { unmatched.push(en || '—'); return; }
      const item = coachRehab.phases[phaseIndex].exercises[exIndex];
      item.libId = entry.id;
      const media = libMediaUrl(entry);
      if (media) {
        item.imageUrl = media;
        item.image = '';
        matched++;
      }
    });
  });

  showRehab();
  /* مفيش تمرين بيسيب فاضي من غير سبب: بنقول كام اتطابق من كام،
     ولو فيه تمارين مالها تطابق في المكتبة بنسمّيها. */
  const base = fill('images_matched', { n: matched }) + ' — ' + t('template_loaded');
  coachMessage.textContent = unmatched.length
    ? base + ' · ' + (lang === 'en'
        ? (totalEx - unmatched.length) + '/' + totalEx + ' exercises matched, ' + unmatched.length + ' with no catalogue match: ' + unmatched.slice(0, 3).join(', ')
        : (totalEx - unmatched.length) + '/' + totalEx + ' تمرينًا متطابقًا، و' + unmatched.length + ' ليس لها تطابق في المكتبة: ' + unmatched.slice(0, 3).join('، '))
    : base;
});


/* أجهزة العلاج الطبيعي ومحرر التأهيل عند الأخصائي — في features/devices.js */
initDevices({ setDoc, MODALITIES, MODALITY_PROTOCOLS, db, t, DELETE_ICON_SVG, setStatusMessage, problemText, coachExerciseItem, coachMessage, docTooBig, rehabBodyPart, rehabInjury, rehabAbout, rehabCurrent, rehabPhases, readRehabFields, fillPhasePickers, renderRehabPhotos, addToTarget, iconSvg, notifyProgramChange, tr, modalityValueText, physioCanEdit, physioCanView, getLang: function () { return lang; }, getCoachRehab: function () { return coachRehab; }, getCurrentClient: function () { return currentClient; }, getCoachPhysio: function () { return coachPhysio; } });

/* features/templates.js */
runTemplates1();

/* ---------- برنامج التحضير البدني حسب الرياضة ---------- */

const coachSport = document.getElementById('coach-sport');

/* features/templates.js */
runTemplates2();

/* ---------- برامج المدرب نفسه (myTemplates) ---------- */
/*
 * غير البرامج الجاهزة اللي جوه sports.js، أي مدرب أو متخصص يقدر يحفظ
 * اليوم اللي بناه كبرنامج باسمه ويرجعه لأي عميل تاني. بنخزّن في البرنامج
 * معرف التمرين في المكتبة (libId) مش الصورة نفسها — عشان المستند
 * مايكبرش، والصورة بتتجمّع من المكتبة وقت التحميل زي أي تمرين عادي.
 */
let myTemplates = [];
let myTemplatesLoaded = false;

/* features/templates.js */
runTemplates3();

async function loadMyTemplates() {
  try {
    const snap = await getDocs(collection(db, 'myTemplates'));
    myTemplates = [];
    snap.forEach(function (docSnap) {
      const data = docSnap.data() || {};
      myTemplates.push({
        id: docSnap.id,
        custom: true,
        group: 'custom',
        ownerEmail: data.ownerEmail || '',
        ownerName: data.ownerName || '',
        ar: data.ar || data.en || '',
        en: data.en || data.ar || '',
        note: data.note || null,
        sections: data.sections || {}
      });
    });
    myTemplates.sort(function (a, b) { return templateTitle(a).localeCompare(templateTitle(b)); });
    myTemplatesLoaded = true;
  } catch (error) {
    // مش مشكلة تمنع الشغل — البرامج الجاهزة تفضل شغالة عادي
    myTemplates = [];
    myTemplatesLoaded = false;
  }
}

if (deleteMyTemplateBtn) {
  deleteMyTemplateBtn.addEventListener('click', async function () {
    const tpl = templateById(sportTemplatePick.value);
    if (!isMyTemplate(tpl)) return;
    myTemplateMessage.textContent = t('saving');
    try {
      await deleteDoc(doc(db, 'myTemplates', tpl.id));
      myTemplates = myTemplates.filter(function (item) { return item.id !== tpl.id; });
      sportTemplatePick.value = '';
      fillSportTemplatePicker();
      myTemplateMessage.textContent = fill('template_deleted', { name: templateTitle(tpl) });
    } catch (error) {
      myTemplateMessage.textContent = problemText(error);
    }
  });
}

/* features/templates.js */
runTemplates4();

coachSport.addEventListener('change', async function () {
  currentClientSport = coachSport.value;
  fillSportTemplatePicker();
  if (!currentClient) return;
  try {
    await setDoc(doc(db, 'clients', currentClient), {
      name: currentClientName,
      sport: currentClientSport
    });
  } catch (error) {
    coachMessage.textContent = problemText(error);
  }
});

/* features/templates.js */
runTemplates5();

/* ============================ المكتبة الجاهزة ============================ */

// المكتبة بقت محلية وثنائية اللغة (عربي/إنجليزي) من exercise-library.js —
// من غير أي اعتماد على الإنترنت أو مصدر خارجي، فبتشتغل فورًا ومترجمة كاملة
let libraryData = EXERCISE_LIBRARY;

const libSearch = document.getElementById('lib-search');
const libMuscle = document.getElementById('lib-muscle');
const libEquip = document.getElementById('lib-equip');
const libChips = document.getElementById('lib-chips');
let activeCategory = '';
let suggestedCategory = '';
let suggestedMuscle = '';
const libGrid = document.getElementById('lib-grid');
const libMessage = document.getElementById('lib-message');

/* features/templates.js */
runTemplates6();

// المكتبة المشتركة بتتفتح إما من برنامج عميل (تمرين/تأهيل) أو من كلاس —
// المتغير ده بيحدد لمين التمرين اللي هيتضاف لما نضغط على كارت في المكتبة
let libraryContext = 'coach';
function libBackLabel(key) {
  const b = document.getElementById('lib-back-btn');
  b.dataset.t = key;
  b.textContent = t(key);
}

/* المكتبة كلها: من غير أي تصفية جاهزة */
function openLibraryAll() {
  openLibrary();
  suggestedCategory = '';
  suggestedMuscle = '';
  activeCategory = '';
  libActiveSub = '';
  ['lib-search', 'lib-muscle', 'lib-equip', 'lib-level'].forEach(function (id) { const n = document.getElementById(id); if (n) n.value = ''; });
  loadLibrary();
}

/* على الموبايل: التمارين تبان على طول، والتصفية بالعضلة والأداة بزرار */
function paintLibFold() {
  const screen = document.getElementById('library-screen');
  const btn = document.getElementById('lib-fold-btn');
  const open = !screen.classList.contains('lib-folded');
  const muscle = document.getElementById('lib-muscle');
  const picked = muscle && muscle.value ? muscle.options[muscle.selectedIndex].textContent : '';
  btn.textContent = (open ? (lang === 'en' ? 'Hide filters' : 'إخفاء التصفية') : (lang === 'en' ? 'Filter by muscle or equipment' : 'تصفية بالعضلة أو الأداة'))
    + (!open && picked ? ' · ' + picked : '');
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}
document.getElementById('lib-fold-btn').addEventListener('click', function () {
  document.getElementById('library-screen').classList.toggle('lib-folded');
  paintLibFold();
});
new MutationObserver(paintLibFold).observe(document.getElementById('lib-message'), { childList: true, characterData: true, subtree: true });
document.getElementById('open-library-all-btn').addEventListener('click', function () {
  if (!guardLibrary('exercises', coachMessage)) return;
  openLibraryAll();
});

function openLibrary() {
  libraryContext = 'coach';
  libBackLabel('back_program');
  saveCurrentDay();
  if (coachMode === 'rehab') readRehabFields();
  // اقترح نوع التمرين حسب القسم اللي بتضيف فيه
  suggestedCategory = (coachMode !== 'rehab')
    ? (SECTION_DEFAULT_CATEGORY[targetSection.value] || '')
    : '';
  // العضلة اللي اختارها المدرب لليوم ده تبقى الفلتر الجاهز في المكتبة
  suggestedMuscle = (coachMode !== 'rehab' && coachMuscle) ? (coachMuscle.value || '') : '';
  showScreen(libraryScreen);
  loadLibrary();
}

/* features/templates.js */
runTemplates7();

document.getElementById('lib-back-btn').addEventListener('click', function () {
  if (libraryContext === 'home') {
    libBackLabel('back_program');
    showScreen(clientsScreen);
    return;
  }
  if (libraryContext === 'plan') {
    planPendingKind = '';
    showScreen(document.getElementById('plan-screen'));
    return;
  }
  if (libraryContext === 'class') {
    renderClassExercises(classExercisesList, currentClass, true);
    showScreen(classDetailScreen);
    return;
  }
  showScreen(coachScreen);
  if (coachMode === 'rehab') showRehab(); else showCoachDay();
});

/*
 * المكتبة الكبيرة (المصدر المفتوح free-exercise-db) — دي اللي فيها مئات
 * التمارين بصورها. المكتبة العربية المحلية (EXERCISE_LIBRARY) بتفضل هي
 * الأساس لأنها مترجمة ومشروحة بالعربي، وبنضيف عليها:
 *   1) صور التمارين العربية من المكتبة الكبيرة بمطابقة الاسم الإنجليزي
 *   2) باقي تمارين المكتبة الكبيرة اللي مش موجودة عندنا (بالإنجليزي بصورها)
 * الشاشة بتفتح فورًا بالعربي من غير انتظار، والباقي بيتضاف لما التحميل يخلص.
 * لو النت فشل بتفضل المكتبة العربية شغالة عادي.
 */
let remoteLibraryState = 'idle';   // idle | loading | done

function mergeRemoteLibrary(remote) {
  if (!Array.isArray(remote) || !remote.length) return;

  // فهرس بالاسم الإنجليزي المبسّط عشان المطابقة تبقى سريعة
  const localByName = {};
  baseLibrary().forEach(function (exercise) {
    const enName = (exercise.name && exercise.name.en) ? normaliseName(exercise.name.en) : '';
    if (enName) localByName[enName] = exercise;
  });

  const merged = [];

  remote.forEach(function (item) {
    if (!item || !item.name || !item.primaryMuscles) return;
    const key = normaliseName(item.name);
    const local = localByName[key];

    if (local) {
      // تمرين عربي عندنا بنفس الاسم — ناخد صورته بس ونسيب الترجمة زي ما هي
      if (item.images && item.images.length && !local.images) local.images = item.images;
      return;
    }

    merged.push({
      id: remoteLibraryId(item.name),
      name: { ar: '', en: item.name },
      category: item.category || 'strength',
      equipment: item.equipment || 'other',
      primaryMuscles: item.primaryMuscles || [],
      secondaryMuscles: item.secondaryMuscles || [],
      howTo: { ar: '', en: (item.instructions || []).join(' ') },
      images: item.images || []
    });
  });

  remoteLeftovers = merged;
  rebuildLibraryData();

  // الأسماء العربية (مسودة معتمدة الأسلوب) لتمارين المكتبة الخارجية — ملف بيانات مستقل
  import('./library/db-names-ar.js').then(function (mod) {
    const names = mod.DB_NAMES_AR || {};
    let touched = 0;
    remoteLeftovers.forEach(function (ex) {
      const n = names[ex.id];
      if (!n) return;
      ex.name = { ar: n[0], en: ex.name.en };
      ex.howTo = { ar: n[1], en: (ex.howTo && ex.howTo.en) || '' };
      delete ex._prepped; delete ex._nameN;
      touched++;
    });
    if (touched) {
      rebuildLibraryData();
      if (typeof renderLibrary === 'function' && document.getElementById('library-screen') && !document.getElementById('library-screen').classList.contains('hidden')) renderLibrary();
    }
  }).catch(function () { /* الأسماء الإنجليزي بتفضل شغالة */ });

  /*
   * مرحلة تانية: التمارين العربية اللي اسمها الإنجليزي مش مطابق حرفيًا
   * لاسم في المكتبة الكبيرة (زي "Barbell Bench Press" مقابل
   * "Barbell Bench Press - Medium Grip") — بندوّرلها بمطابقة تقريبية
   * عشان تاخد صورتها هي كمان بدل ما تفضل من غير صورة
   */
  EXERCISE_LIBRARY.forEach(function (exercise) {
    if (exercise.images && exercise.images.length) return;
    const enName = (exercise.name && exercise.name.en) ? exercise.name.en : '';
    if (!enName) return;
    const path = findLibraryImage(enName);
    if (path) exercise.images = [path];
  });

  /*
   * مرحلة تالتة: تمارين اسمها عندنا مختلف تمامًا عن اسمها في المكتبة
   * الكبيرة (زي "Battle Ropes" اللي اسمها هناك "Battling Ropes")، فلا
   * المطابقة الحرفية ولا التقريبية بتلاقيها. الأسماء البديلة مكتوبة
   * في EXERCISE_IMAGE_ALIASES تحت، وكل واحد منها اتأكدنا إن صورته
   * فعلاً بتوصف نفس الحركة — مش مجرد اسم قريب
   */
  Object.keys(EXERCISE_IMAGE_ALIASES).forEach(function (localName) {
    const exercise = EXERCISE_LIBRARY.filter(function (item) {
      return item.name && item.name.en === localName;
    })[0];
    if (!exercise || (exercise.images && exercise.images.length)) return;
    const aliases = EXERCISE_IMAGE_ALIASES[localName];
    for (let i = 0; i < aliases.length; i++) {
      const path = findLibraryImage(aliases[i]);
      if (path) { exercise.images = [path]; return; }
    }
  });
}
let unifiedState = 'idle';
let unifiedRetried = false;
/* الكتالوج الموحّد بعد التحويل + خريطة المعرّفات (الأساسية والقديمة) */
let unifiedList = null;
let unifiedById = null;
let cautionIndex = null;

/* تحذيرات الإصابات (cautions) مش موجودة في الكتالوج الموحّد، لكنها موجودة
   في الفهرس الموسّع والتمارين الأصلية. بنجمعها بالـid والـalias والاسم
   الإنجليزي ونحطّها على تمارين الكتالوج عشان فلتر العميل وبانر التحذير
   مايفضلوش فاضيين. */
function buildCautionIndex(rows) {
  const map = new Map();
  (rows || []).forEach(function (ex) {
    if (!ex) return;
    const ca = ex.cautions || ex.ca || [];
    if (!ca.length) return;
    if (ex.id) map.set(ex.id, ca);
    const nm = ex.name || ex.n;
    const en = nm && (typeof nm === 'object' ? nm.en : nm);
    if (en) map.set('n:' + normaliseName(en), ca);
  });
  cautionIndex = map;
  return map;
}

async function loadUnifiedLibrary() {
  if (unifiedState !== 'idle') return unifiedState === 'done';
  unifiedState = 'loading';
  try {
    const response = await fetch(UNIFIED_LIBRARY_URL);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const text = await response.text();
    const m = text.match(/UNIFIED_EXERCISES\s*=\s*(\[[\s\S]*?\]);/);
    if (!m) throw new Error('shape');
    const arr = JSON.parse(m[1]);
    if (!Array.isArray(arr) || !arr.length) throw new Error('empty');
    const mapped = arr.map(unifiedToLib).filter(Boolean);
    if (!mapped.length) throw new Error('map');
    unifiedList = mapped;
    unifiedById = buildUnifiedIdMap(mapped);
    linkUnifiedRehab();
    if (cautionIndex) applyUnifiedCautions();
    libraryData = unifiedList;
    unifiedState = 'done';
    if (!libraryScreen.classList.contains('hidden')) {
      rebuildLibraryFilters();
      renderLibrary();
    }
    return true;
  } catch (error) {
    /* فشل التحميل أو الشكل: بنرجع للمكتبة القديمة زي ما هي،
       ومحاولة تانية واحدة بعد ٣ ثواني — شبكة الموبايل بتقطع وترجع. */
    unifiedState = 'failed';
    if (!unifiedRetried) {
      unifiedRetried = true;
      setTimeout(function () {
        unifiedState = 'idle';
        if (!libraryScreen.classList.contains('hidden')) {
          loadUnifiedLibrary().then(function (ok) {
            if (ok) { rebuildLibraryFilters(); renderLibrary(); }
          });
        }
      }, 3000);
    }
    return false;
  }
}

async function ensureRemoteLibrary() {
  if (remoteLibraryState !== 'idle') return;
  remoteLibraryState = 'loading';

  const cached = readRemoteLibraryCache();
  if (cached) {
    mergeRemoteLibrary(cached);
    remoteLibraryState = 'done';
    if (!libraryScreen.classList.contains('hidden')) {
      rebuildLibraryFilters();
      renderLibrary();
    }
    return;
  }

  try {
    const response = await fetch(LIBRARY_URL);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const remote = await response.json();
    mergeRemoteLibrary(remote);
    writeRemoteLibraryCache(remote);
    remoteLibraryState = 'done';
    if (!libraryScreen.classList.contains('hidden')) {
      rebuildLibraryFilters();
      renderLibrary();
    }
  } catch (error) {
    // مفيش نت أو المصدر مش متاح — المكتبة العربية المحلية بتفضل شغالة
    remoteLibraryState = 'idle';
  }
}

function rebuildLibraryFilters() {
  if (!libraryData) return;
  libraryData.forEach(prepLibEntry);

  const keepMuscle = libMuscle.value;
  const keepEquip = libEquip.value;
  const levelSel = document.getElementById('lib-level');
  const keepLevel = levelSel ? levelSel.value : '';

  const keepCategory = activeCategory;
  const muscles = [];
  const equipment = [];
  const present = {};

  libraryData.forEach(function (exercise) {
    (exercise.primaryMuscles || []).forEach(function (muscle) {
      if (muscles.indexOf(muscle) === -1) muscles.push(muscle);
    });
    if (exercise.equipment && equipment.indexOf(exercise.equipment) === -1) {
      equipment.push(exercise.equipment);
    }
    if (exercise._g) present[exercise._g] = true;
  });
  // ترتيب ثابت للأقسام بدل الترتيب الأبجدي — القوة الأول والتأهيل في الآخر
  const categories = LIB_GROUP_ORDER.filter(function (g) { return present[g]; });

  libMuscle.innerHTML = '';
  libEquip.innerHTML = '';

  if (suggestedCategory && categories.indexOf(suggestedCategory) !== -1) {
    activeCategory = suggestedCategory;
    libActiveSub = '';
    suggestedCategory = '';
  } else if (categories.indexOf(keepCategory) === -1) {
    activeCategory = '';
    libActiveSub = '';
  }

  renderCategoryChips(categories);

  const anyMuscle = document.createElement('option');
  anyMuscle.value = '';
  anyMuscle.textContent = t('all_muscles');
  libMuscle.appendChild(anyMuscle);

  const anyEquip = document.createElement('option');
  anyEquip.value = '';
  anyEquip.textContent = t('all_equipment');
  libEquip.appendChild(anyEquip);

  muscles.sort().forEach(function (muscle) {
    const option = document.createElement('option');
    option.value = muscle;
    option.textContent = muscleName(muscle);
    libMuscle.appendChild(option);
  });

  equipment.sort().forEach(function (item) {
    const option = document.createElement('option');
    option.value = item;
    option.textContent = equipName(item);
    libEquip.appendChild(option);
  });

  renderEquipStrip(equipment);
  renderMuscleStrip(muscles);

  if (levelSel) {
    levelSel.innerHTML = '';
    [['', t('lib_all_levels')], ['1', t('level_1')], ['2', t('level_2')], ['3', t('level_3')]].forEach(function (o) {
      const op = document.createElement('option');
      op.value = o[0];
      op.textContent = o[1];
      levelSel.appendChild(op);
    });
    levelSel.value = keepLevel;
  }

  // "مناسب للعميل" بيظهر بس لو العميل عنده حالة صحية مسجّلة
  const safeBtn = document.getElementById('lib-safe-only');
  if (safeBtn) {
    const has = clientCautionKeys().length > 0;
    safeBtn.classList.toggle('hidden', !has);
    if (!has) { libSafeOnly = false; safeBtn.classList.remove('active'); }
  }

  // لو المدرب اختار عضلة مستهدفة قبل ما يفتح المكتبة، بنفلتر عليها
  if (suggestedMuscle && muscles.indexOf(suggestedMuscle) !== -1) {
    libMuscle.value = suggestedMuscle;
    suggestedMuscle = '';
  } else {
    libMuscle.value = keepMuscle;
  }
  libEquip.value = keepEquip;
}

function renderCategoryChips(categories) {
  libChips.innerHTML = '';

  const all = [''].concat(categories);

  all.forEach(function (key) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip' + (key === activeCategory ? ' active' : '');

    const icon = document.createElement('span');
    icon.className = 'inline-icon';
    const catPhoto = key ? adamImgEl('cat', key, 'chip-photo') : null;
    if (catPhoto) icon.appendChild(catPhoto); else icon.innerHTML = categoryIconSvg(key);
    chip.appendChild(icon);

    const label = document.createElement('span');
    label.textContent = key === '' ? t('all_categories') : categoryName(key);
    chip.appendChild(label);

    chip.addEventListener('click', function () {
      activeCategory = key;
      libActiveSub = '';
      resetLibPage();
      renderCategoryChips(categories);
      renderLibrary();
    });
    libChips.appendChild(chip);
  });
  renderSubChips();
}

/* الأقسام الفرعية بتظهر تحت أول ما تختار قسم (صدر، ضهر… أو ركبة، كاحل…) */
function renderSubChips() {
  const box = document.getElementById('lib-subchips');
  if (!box) return;
  box.innerHTML = '';
  if (!activeCategory || !libraryData) { box.classList.add('hidden'); return; }
  const present = {};
  libraryData.forEach(function (ex) { if (ex._g === activeCategory && ex._s) present[ex._s] = true; });
  const subs = Object.keys(SUBCATS[activeCategory] || {}).filter(function (k) { return present[k]; });
  if (!subs.length) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  [''].concat(subs).forEach(function (key) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip small' + (key === libActiveSub ? ' active' : '');
    chip.setAttribute('data-sub', key);
    chip.textContent = key ? subName(activeCategory, key) : t('all_categories');
    chip.addEventListener('click', function () {
      libActiveSub = key;
      resetLibPage();
      renderSubChips();
      renderLibrary();
    });
    box.appendChild(chip);
  });
}

/*
 * المكتبة كانت بتعرض ٦٠ وبس، وتكتب "٦٠ من ١٨٠" من غير أي طريقة
 * توصل للباقي — يعني تلتين المكتبة كانوا مدفونين. دلوقتي فيه زرار
 * بيزوّد ٦٠ كمان، والعداد بيرجع من الأول مع أي فلتر أو بحث جديد
 */
const LIB_PAGE = 60;

/* features/catalog.js */
runCatalog1();

/* مكتبتي الخاصة (تمارين الأخصائي) — في features/my-library.js */
initMyLibrary({ setDoc, deleteDoc, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, DELETE_ICON_SVG, setStatusMessage, muscleName, equipName, exerciseHasAnatomyDetail, coachScreen, mylibScreen, guardLibrary, problemText, showScreen, adamEmptyArt, openPreview, coachMessage, saveCurrentDay, showCoachDay, readRehabFields, addToTarget, compressImage, isFullAdminAccount, exMediaUpgrade, authEmailLower, getCoachMode: function () { return coachMode; } });

/* ============================ شاشة العميل ============================ */

let clientWeek = emptyWeek();
let clientRehab = emptyRehab();
let clientDay = todayIndex;
/*
 * الجلسة اللي العميل بيتمرنها النهاردة فعلًا — مش لازم تكون خطة
 * النهاردة. اللي فاته تمرين الاتنين يقدر يعمله التلات، واللي عايز
 * يقدّم تمرين بكره يعمله النهاردة. الحياة مش بتمشي بجدول ثابت،
 * والبرنامج المفروض يمشي معاها مش العكس
 */
let sessionDay = todayIndex;
/* الحصة المعروضة في اليوم (لو اليوم فيه أكتر من حصة) */
let clientSession = 0;
let clientEmail = '';
let clientRecord = null;
let clientSport = '';
let selfMode = false;
let selfWeekData = null;
let selfNutData = null;
let clientWeekCoach = null;
let clientNutritionCoach = null;
let clientName = '';
let doneToday = [];
let actualSetsToday = {};
/* آخر أوزان سجّلها العميل لكل تمرين (حسب التمرين نفسه لا مكانه في اليوم) لتعبئة الجلسة التالية */
let liftLast = {};
/* السبحة: كام مجموعة خلّصها العميل في كل تمرين النهاردة { 'main:0': 3 } */
let setsDoneToday = {};
let rehabSetsDoneToday = {};
let rehabDoneToday = [];
let rehabActualSetsToday = {};
let progressHistory = [];
let clientSessions = [];
let clientMode = 'training';

const clientTraining = document.getElementById('client-training');

/* features/catalog.js */
runCatalog2();
const ctabTraining = document.getElementById('ctab-training');
const ctabRehab = document.getElementById('ctab-rehab');

/* features/catalog.js */
runCatalog3();
const homeHello = document.getElementById('home-hello');
const homeCards = document.getElementById('home-cards');

/* features/catalog.js */
runCatalog4();
const clientAppbar = document.getElementById('client-appbar');

/* features/catalog.js */
runCatalog5();
const ctabConsultBadge = document.getElementById('ctab-consult-badge');
const clientConsultPanel = document.getElementById('client-consult');
const clientConsultProvider = document.getElementById('client-consult-provider');
const clientConsultText = document.getElementById('client-consult-text');
const clientConsultSendBtn = document.getElementById('client-consult-send-btn');
const clientConsultMessage = document.getElementById('client-consult-message');
const clientConsultReplies = document.getElementById('client-consult-replies');
const clientConsultRequests = document.getElementById('client-consult-requests');

// فريق العميل (المدرب الأساسي + أي متخصص اختاره) بأسمائهم — بيتحمّل
// أول ما يفتح تبويب الاستشارة عشان نعرف نعرض الأسماء ونملا قائمة الاختيار
let clientConsultTeam = [];

const clientSections = document.getElementById('client-sections');
const dayName = document.getElementById('day-name');
const progress = document.getElementById('progress');
const dayVolumeEl = document.getElementById('day-volume');
const weekVolumeEl = document.getElementById('week-volume');
const finishButton = document.getElementById('finish');
const resetButton = document.getElementById('reset');

function setClientMode(mode) {
  if (mode !== clientMode && typeof window.ADAM_ANALYSIS?.close === 'function') window.ADAM_ANALYSIS.close({ soft: true });
  clientMode = mode;
  clientHomePanel.classList.toggle('hidden', mode !== 'home');
  clientTraining.classList.toggle('hidden', mode !== 'training');
  clientRehabPanel.classList.toggle('hidden', mode !== 'rehab');
  clientNutritionPanel.classList.toggle('hidden', mode !== 'nutrition');
  clientActivityPanel.classList.toggle('hidden', mode !== 'activity');
  clientClassesPanel.classList.toggle('hidden', mode !== 'classes');
  clientStorePanel.classList.toggle('hidden', mode !== 'store');
  clientConsultPanel.classList.toggle('hidden', mode !== 'consult');
  const clientPhysioEl = document.getElementById('client-physio');
  if (clientPhysioEl) clientPhysioEl.classList.toggle('hidden', mode !== 'physio');
  const ctabPhysioEl = document.getElementById('ctab-physio');
  if (ctabPhysioEl) ctabPhysioEl.classList.toggle('active', mode === 'physio');
  ctabTraining.classList.toggle('active', mode === 'training');
  ctabRehab.classList.toggle('active', mode === 'rehab');
  ctabNutrition.classList.toggle('active', mode === 'nutrition');
  ctabActivity.classList.toggle('active', mode === 'activity');
  ctabClasses.classList.toggle('active', mode === 'classes');
  ctabStore.classList.toggle('active', mode === 'store');
  ctabConsult.classList.toggle('active', mode === 'consult');
  if (mode === 'home') renderClientHome();
  ensureClientBackBars();
  ensureOwnLinks();
  paintAppbar();
  if (!clientScreen.classList.contains('hidden')) navRecord(clientScreen, mode);
  fxMiniSync();
  window.scrollTo(0, 0);
}

/* features/catalog.js */
runCatalog6();
function enterCoachPreview(email) {
  coachPreviewOn = true;
  if (email) brandCall('apply', email, { welcome: false }); else brandCall('reset');
  let bar = document.getElementById('coach-preview-bar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'coach-preview-bar';
    bar.className = 'preview-bar coach-preview-bar';
    const note = document.createElement('span');
    note.className = 'cpv-note dock-detail';
    bar.appendChild(note);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cpv-exit';
    btn.addEventListener('click', exitCoachPreview);
    bar.appendChild(btn);
    document.getElementById('site-mode-status').appendChild(bar);
  }
  bar.querySelector('.cpv-note').textContent = t('cpv_note');
  bar.querySelector('.cpv-exit').textContent = t('cpv_exit');
  bar.style.display = 'flex';
  window.ADAM_DOCK?.register(bar, 'coach-preview');
  window.ADAM_DOCK?.refresh();
  showScreen(clientsScreen);
  loadClients();
}
function exitCoachPreview() {
  coachPreviewOn = false;
  const bar = document.getElementById('coach-preview-bar');
  if (bar) bar.style.display = 'none';
  brandCall('apply', currentProviderEmail, { welcome: false });
  showScreen(clientsScreen);
  loadClients();
}

/* features/shell-bars.js */
runShellBars1();

/* الشكاوى من ناحية العميل — في features/complaints.js */
initComplaints({ setDoc, db, t, setStatusMessage, clientProfileScreen, showScreen, consultDateText, cmpErrText, loadClientConsultTeam, notify, getLang: function () { return lang; }, getClientEmail: function () { return clientEmail; }, getClientName: function () { return clientName; }, getClientConsultTeam: function () { return clientConsultTeam; } });

/* الشكاوى: لوحة التحكم ومربعات العميل الرئيسية — في features/complaints-admin.js */
initComplaintsAdmin({ updateDoc, auth, db, t, setStatusMessage, homeTiles, setClientMode, iconSvg, cmpErrText, COMPLAINT_STATUSES, complaintTypeLabel, complaintStatusLabel, loadClientConsult, showClientActivity, showClientClasses, showClientStore, notify });

/* features/shell-bars.js */
runShellBars2();
let squadCurrent = null;
let squadTab = 'today';
let squadLogs = [];
let squadUnsub = null;
let squadReturn = null;
let squadTalk = [];
let squadPlan = null;
/* جاهزية اللاعبين وحالة توافرهم: مستندات منفصلة يقرؤها الجهاز الفني وصاحبها فقط،
   ولا يراها زملاء الفريق (عكس سجلات logs التي يراها الفريق كله للوحة والمنافسة)
   squads/{id}/readiness/{date}__{email} = { date, email, wellness }
   squads/{id}/availability/{email} = { s, until, at, by } */
let squadReady = [];
let squadAvail = {};
let squadReadyUnsub = null;

function sqStopLive() {
  if (squadUnsub) { try { squadUnsub(); } catch (e) { /* تجاهل */ } squadUnsub = null; }
  if (squadReadyUnsub) { try { squadReadyUnsub(); } catch (e) { /* تجاهل */ } squadReadyUnsub = null; }
}

/* features/squads.js */
runSquads1();

/* ---------- شاشة الفريق (المدرب واللاعب) ---------- */
async function openSquad(id, returnScreen) {
  squadReturn = returnScreen || null;
  sqStopLive();
  await ensureExtraLibrary();
  if (!myTemplatesLoaded && sqIsCoach()) { try { await loadMyTemplates(); } catch (e) { /* تجاهل */ } }
  let sq = squadsCache.filter(function (x) { return x.id === id; })[0];
  try {
    const d = await getDoc(doc(db, 'squads', id));
    if (d.exists()) sq = Object.assign({ id: id }, d.data());
  } catch (error) { /* نكمّل بالنسخة اللي معانا */ }
  if (!sq) return;
  squadCurrent = sq;
  squadTab = 'today';
  squadLogs = await sqLoadLogs(id);
  const rd = await sqLoadReadiness(sq);
  squadReady = rd.ready;
  squadAvail = rd.avail;
  if (rd.staff) await sqMigrateReadiness(sq, squadLogs);
  squadLogs = squadLogs.filter(function (l) { return !l.__moved; });
  squadTalk = sqIsCoach() ? await sqLoadTalk(id) : [];
  squadPlan = await planFetch(planDocId('squad', id));
  /* لاعبين جداد اتضافوا؟ نحدّث مين يقدر يشوف المخطط */
  if (squadPlan && sqIsLead(sq) && JSON.stringify((squadPlan.viewers || []).slice().sort()) !== JSON.stringify(sqPlanViewers(sq).slice().sort())) {
    setDoc(doc(db, 'seasonPlans', planDocId('squad', id)), { viewers: sqPlanViewers(sq) }, { merge: true }).catch(function () {});
  }
  showScreen(sqScreen());
  sqStartLive();
  renderSquad();
}

function sqStartLive() {
  sqStopLive();
  if (!squadCurrent) return;
  try {
    const q = query(collection(db, 'squads', squadCurrent.id, 'logs'), where('date', '==', todayStamp));
    squadUnsub = onSnapshot(q, function (snap) {
      const todays = snap.docs.map(function (d) {
        /* التحديث اللحظي من logs مافيهوش الخانات الخاصة: نحتفظ باللي اتحمّل */
        const row = d.data();
        const old = squadLogs.filter(function (l) { return l.date === row.date && l.email === row.email; })[0];
        if (old) SQ_PRIVATE.forEach(function (k) { if (old[k] !== undefined) row[k] = old[k]; });
        return row;
      });
      squadLogs = squadLogs.filter(function (l) { return l.date !== todayStamp; }).concat(todays);
      if (squadTab === 'today') renderSquadBoard();
    });
  } catch (error) { squadUnsub = null; }
  /* الجهاز الفني: إجابات استبيان اليوم تصل فورًا */
  if (sqIsCoach()) {
    try {
      const rq = query(collection(db, 'squads', squadCurrent.id, 'readiness'), where('date', '==', todayStamp));
      let first = true;
      squadReadyUnsub = onSnapshot(rq, function (snap) {
        const todays = snap.docs.map(function (d) { return d.data(); });
        squadReady = squadReady.filter(function (r) { return r.date !== todayStamp; }).concat(todays);
        if (first) { first = false; return; }
        if (squadTab === 'health') renderSquad();
        else if (squadTab === 'today') renderSquadBoard();
      }, function () { squadReadyUnsub = null; });
    } catch (error) { squadReadyUnsub = null; }
  }
}

function renderSquad() {
  const sq = squadCurrent;
  document.getElementById('squad-title').textContent = sq.name;
  const roleLine = document.getElementById('squad-role');
  if (roleLine) {
    const r = sqRole(sq);
    roleLine.textContent = r === 'lead' ? t('sq_role_lead') : (r === 'staff' ? fill('sq_role_staff', { name: sq.coachName || t('sq_lead_coach') }) : '');
    roleLine.classList.toggle('hidden', r === 'player');
  }
  renderSquadSeason();
  const tabs = document.getElementById('sq-tabs');
  tabs.innerHTML = '';
  const role = sqRole(sq);
  const list = role === 'player' ? ['today', 'season', 'score', 'groups', 'tests', 'me'] : (role === 'lead' ? ['today', 'season', 'players', 'attendance', 'score', 'groups', 'tests', 'reports', 'talk', 'staff'] : ['today', 'season', 'players', 'attendance', 'score', 'groups', 'tests', 'reports', 'talk']);
  /* تبويبات إضافية من squad-pro.js (المباريات والأحمال والجاهزية) بعد تبويب الموسم */
  if (window.adamSquadPro) {
    const extra = window.adamSquadPro.tabs(role) || [];
    const at = list.indexOf('season');
    if (extra.length) list.splice(at === -1 ? 1 : at + 1, 0, ...extra);
  }
  if (list.indexOf(squadTab) === -1) squadTab = 'today';
  const pendingN = role === 'lead' ? squadTalk.filter(function (x) { return x.kind === 'suggest' && x.status === 'pending'; }).length : 0;
  list.forEach(function (key) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sq-tab' + (squadTab === key ? ' on' : '');
    b.setAttribute('data-tab', key);
    b.textContent = (window.adamSquadPro && window.adamSquadPro.has(key)) ? window.adamSquadPro.label(key) : (key === 'score' ? sqL('النقاط', 'Score') : t('sq_tab_' + key));
    if (key === 'talk' && pendingN) {
      const badge = document.createElement('span');
      badge.className = 'sq-badge';
      badge.textContent = String(pendingN);
      b.appendChild(badge);
    }
    b.addEventListener('click', function () { squadTab = key; renderSquad(); });
    tabs.appendChild(b);
  });
  const pane = document.getElementById('sq-pane');
  pane.innerHTML = '';
  if (squadTab === 'today') renderSquadToday(pane);
  else if (squadTab === 'season' && role === 'player') renderSquadSeasonView(pane, function () { squadTab = 'today'; renderSquad(); });
  else if (squadTab === 'season') renderSquadSeasonEditor(pane);
  else if (squadTab === 'players') renderSquadPlayers(pane);
  else if (squadTab === 'groups') renderSquadGroups(pane);
  else if (squadTab === 'score') renderSquadScore(pane);
  else if (squadTab === 'attendance') renderSquadAttendance(pane);
  else if (squadTab === 'reports') renderSquadReports(pane);
  else if (squadTab === 'tests') renderSquadTests(pane);
  else if (squadTab === 'talk') renderSquadTalk(pane);
  else if (squadTab === 'staff') renderSquadStaff(pane);
  else if (window.adamSquadPro && window.adamSquadPro.has(squadTab)) window.adamSquadPro.render(squadTab, pane);
  else renderSquadMe(pane);
  /* عنوان التبويب كما في التصميم المعتمد (285 و284) */
  const squadScreen = document.getElementById('squad-screen');
  squadScreen.classList.toggle('sq-groups-view', squadTab === 'groups');
  squadScreen.classList.toggle('sq-report-view', squadTab === 'reports');
  if (squadTab === 'groups') document.getElementById('squad-title').textContent = sqL('المجموعات', 'Groups');
  else if (squadTab === 'reports') document.getElementById('squad-title').textContent = sqL('تقرير الفريق', 'Team report');
}

/* جسر لملف squad-pro.js: يقرأ حالة الفريق الحالي ويحفظ بنفس المسارات المستخدمة هنا */
window.__adamSquad = {
  current: function () { return squadCurrent; },
  logs: function () { return squadLogs || []; },
  readiness: function () { return squadReady || []; },
  availability: function () { return squadAvail || {}; },
  saveReadiness: async function (date, email, wellness) {
    const sq = squadCurrent;
    const row = { date: date, email: email, wellness: wellness };
    await setDoc(doc(db, 'squads', sq.id, 'readiness', date + '__' + email), row);
    squadReady = squadReady.filter(function (r) { return !(r.date === date && r.email === email); }).concat([row]);
  },
  saveAvailability: async function (email, rec) {
    const sq = squadCurrent;
    await setDoc(doc(db, 'squads', sq.id, 'availability', email), rec);
    squadAvail[email] = rec;
  },
  me: function () { return sqMe(); },
  isCoach: function () { return sqIsCoach(); },
  canEdit: function () { return !!squadCurrent && sqCanEdit(squadCurrent); },
  role: function () { return squadCurrent ? sqRole(squadCurrent) : 'player'; },
  lang: function () { return lang; },
  today: function () { return todayStamp; },
  memberName: function (email) { return ((squadCurrent && squadCurrent.memberNames) || {})[email] || String(email || '').split('@')[0]; },
  planWeeks: function () { return squadPlan ? planWeeksFlat(squadPlan) : []; },
  planStart: function () { return squadPlan && squadPlan.start ? squadPlan.start : ''; },
  planWeekInfo: function () {
    if (!squadPlan) return [];
    return planWeeksFlat(squadPlan).map(function (e) {
      const pt = planPeriodType(e.period.type);
      return { n: e.n, load: Number(e.week.load) || 0, period: pv(e.period.name) || pt[lang] || '', color: pt.color || '#8aa0b8', pi: e.pi, block: pv(e.block.name) || '' };
    });
  },
  tests: function () { return sqTests(squadCurrent); },
  testName: function (tt) { return sqTestName(tt); },
  sessionTitle: function (stamp) {
    const sq = squadCurrent;
    if (!sq) return '';
    if (squadPlan && (sq.overrides || {})[stamp] === undefined) {
      const loc = planLocate(squadPlan, stamp);
      if (loc && loc.entry) return loc.session ? (pv(loc.session.title) || t('plan_session')) : t('sq_rest_day');
    }
    const ss = sqSessionsFor(sq, stamp) || [];
    const names = ss.map(function (x) { return x.tpl ? templateTitle(x.tpl) : ''; }).filter(Boolean);
    return names.length ? names.join(' + ') : t('sq_rest_day');
  },
  saveSquad: async function (patch) {
    const sq = squadCurrent;
    await setDoc(doc(db, 'squads', sq.id), patch, { merge: true });
    Object.assign(sq, patch);
  },
  saveLog: async function (date, email, patch) {
    const sq = squadCurrent;
    const data = Object.assign({ date: date, email: email }, patch);
    await sqWriteLog(setDoc, db, sq.id, data);
    const ex = squadLogs.filter(function (l) { return l.date === date && l.email === email; })[0];
    if (ex) Object.assign(ex, patch); else squadLogs.push(data);
  },
  squadInjuries: async function () {
    const sq = squadCurrent;
    const snap = await fetchStaffInjuryReports();
    const members = sq.members || [];
    return snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data() || {}); })
      .filter(function (r) { return r.squadId === sq.id || members.indexOf(r.clientEmail) !== -1; })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  },
  updateInjury: async function (id, patch) { await setDoc(doc(db, 'injuryReports', id), patch, { merge: true }); },
  partName: function (k) { return bodyPartName(k); },
  rerender: function () { if (squadCurrent) renderSquad(); },
  msg: function (text) { const m = document.getElementById('squad-msg'); if (m) m.textContent = text; else if (text) console.warn(text); }
};
let squadAttDate = '';

function renderSquadAttendance(pane) {
  const sq = squadCurrent;
  const date = squadAttDate || todayStamp;
  const nameOf = function (e) { return (sq.memberNames || {})[e] || e.split('@')[0]; };
  const top = document.createElement('div');
  top.className = 'sq-att-top';
  const dl = document.createElement('label');
  dl.className = 'plan-field';
  dl.textContent = sqL('تاريخ الوحدة التدريبية', 'Session date');
  const di = document.createElement('input');
  di.type = 'date'; di.value = date; di.max = todayStamp;
  di.addEventListener('change', function () { squadAttDate = di.value || todayStamp; renderSquad(); });
  dl.appendChild(di);
  top.appendChild(dl);
  const allBtn = document.createElement('button');
  allBtn.type = 'button'; allBtn.className = 'secondary';
  allBtn.textContent = sqL('علّم الكل حضر', 'Mark all present');
  top.appendChild(allBtn);
  pane.appendChild(top);
  /* شاشة 279: ملخص الحضور لهذه الوحدة */
  const sum = document.createElement('div');
  sum.className = 'sq-att-sum';
  pane.appendChild(sum);
  const rowsApi = [];
  const paintSum = function () {
    const n = function (v) { return rowsApi.filter(function (r) { return r.state.att === v; }).length; };
    sum.innerHTML = '';
    [['present', sqL('حاضر', 'Present')], ['late', sqL('متأخر', 'Late')], ['absent', sqL('غائب', 'Absent')]].forEach(function (x, i) {
      const d = document.createElement('div');
      if (!i) d.className = 'hi';
      const b = document.createElement('b'); b.textContent = n(x[0]);
      const sm = document.createElement('small'); sm.textContent = x[1];
      d.append(b, sm); sum.appendChild(d);
    });
  };
  (sq.members || []).forEach(function (email) {
    const ex = squadLogs.filter(function (l) { return l.email === email && l.date === date; })[0] || {};
    const state = { att: ex.attendance || (((Number(ex.doneCount) || 0) > 0 || ex.startedAt) ? 'present' : ''), reason: ex.absenceReason || '' };
    const card = document.createElement('div');
    card.className = 'sq-att-row';
    const nm = document.createElement('strong');
    nm.textContent = nameOf(email);
    const tot = sqAttendanceTotals(email, 0);
    const sub = document.createElement('small');
    sub.textContent = sqL('حضر ', 'Present ') + (tot.present + tot.late) + sqL(' · غاب ', ' · Absent ') + tot.absent + (tot.avgRating !== null ? sqL(' · متوسط التقييم ', ' · Avg rating ') + tot.avgRating + '/10' : '');
    const seg = document.createElement('div');
    seg.className = 'sq-att-seg';
    const reasonSel = document.createElement('select');
    SQ_ABSENCE.forEach(function (a) { const o = document.createElement('option'); o.value = a.id; o.textContent = a[lang]; reasonSel.appendChild(o); });
    reasonSel.value = state.reason || 'permission';
    const paint = function () {
      seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === state.att); });
      reasonSel.style.display = state.att === 'absent' ? '' : 'none';
      card.classList.toggle('absent', state.att === 'absent');
      paintSum();
    };
    [['present', sqL('حضر', 'Present')], ['late', sqL('متأخر', 'Late')], ['absent', sqL('غاب', 'Absent')]].forEach(function (o) {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('data-v', o[0]); b.textContent = o[1];
      b.addEventListener('click', function () { state.att = o[0]; paint(); });
      seg.appendChild(b);
    });
    const num = function (label, val, step) {
      const l = document.createElement('label');
      l.className = 'sq-field';
      const sp = document.createElement('span'); sp.textContent = label;
      const inp = document.createElement('input');
      inp.type = 'number'; inp.inputMode = 'decimal'; if (step) inp.step = step;
      inp.value = val || '';
      l.append(sp, inp);
      return { l: l, inp: inp };
    };
    const rating = num(sqL('التقييم (من 10)', 'Rating (of 10)'), ex.coachRating, '0.5');
    rating.inp.min = '0'; rating.inp.max = '10';
    const mins = num(sqL('دقائق', 'Minutes'), ex.minutes);
    const kcal = num(sqL('حرق (سعر)', 'Burn (kcal)'), ex.kcal);
    const hr = num(sqL('نبض', 'HR'), ex.hr);
    const rpe = num('RPE', ex.rpe);
    const grid = document.createElement('div');
    grid.className = 'sq-att-grid';
    grid.append(rating.l, rpe.l, mins.l, kcal.l, hr.l);
    const note = document.createElement('textarea');
    note.rows = 2; note.placeholder = sqL('ملاحظة المدرب عن اللاعب في هذه الوحدة', 'Coach note for this session'); note.value = ex.coachNote || '';
    const pn = document.createElement('p');
    pn.className = 'hint-text';
    if (ex.playerNote) pn.textContent = sqL('ملاحظة اللاعب: ', 'Player note: ') + ex.playerNote; else pn.style.display = 'none';
    const save = document.createElement('button');
    save.type = 'button'; save.textContent = sqL('حفظ', 'Save');
    const msg = document.createElement('span');
    msg.className = 'sq-att-msg';
    const doSave = async function () {
      if (!state.att) { msg.textContent = sqL('اختر: حضر أو غاب', 'Pick present or absent'); return false; }
      const r = Math.min(10, Math.max(0, Number(rating.inp.value) || 0));
      const rpeN = Math.min(10, Math.max(0, Number(rpe.inp.value) || 0));
      const minN = Math.min(600, Math.max(0, Number(mins.inp.value) || 0));
      const row = {
        email: email, name: nameOf(email), date: date,
        attendance: state.att, absenceReason: state.att === 'absent' ? reasonSel.value : '',
        coachRating: state.att === 'absent' ? 0 : r, coachNote: note.value.trim().slice(0, 500),
        rpe: state.att === 'absent' ? '' : rpe.inp.value, minutes: state.att === 'absent' ? '' : mins.inp.value,
        kcal: state.att === 'absent' ? '' : kcal.inp.value, hr: state.att === 'absent' ? '' : hr.inp.value,
        load: state.att === 'absent' ? 0 : Math.round(rpeN * minN),
        attendanceBy: sqMe(), updatedAt: new Date().toISOString()
      };
      if (!ex.total && !ex.doneCount) { row.doneCount = 0; row.total = 1; row.coachOnly = true; }
      try {
        await sqWriteLog(setDoc, db, sq.id, row);
        const merged = Object.assign({}, ex, row, { excused: undefined });
        squadLogs = squadLogs.filter(function (l) { return !(l.email === email && l.date === date); }).concat([merged]);
        msg.textContent = sqL('حُفظ ✓', 'Saved ✓');
        return true;
      } catch (error) { msg.textContent = problemText(error); return false; }
    };
    save.addEventListener('click', doSave);
    rowsApi.push({ state: state, paint: paint, save: doSave });
    const ci = document.createElement('p');
    ci.className = 'hint-text';
    if (ex.startedAt) {
      const hm = function (iso) { const d = new Date(iso); return isNaN(d.getTime()) ? '' : d.toLocaleTimeString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); };
      ci.textContent = sqL('اللاعب بدأ ', 'Player started ') + hm(ex.startedAt) + (ex.finishedAt ? sqL(' وأنهى ', ' and finished ') + hm(ex.finishedAt) : sqL(' ولم ينتهِ بعد', ' (not finished)')) + (ex.attendance ? '' : sqL(' — في انتظار تأكيدك', ' — awaiting your confirmation'));
    } else ci.style.display = 'none';
    const more = document.createElement('details');
    more.className = 'sq-att-more';
    const sumEl = document.createElement('summary');
    sumEl.textContent = sqL('تقييم وتفاصيل', 'Rating and details');
    more.append(sumEl, grid, note, save);
    if (ex.playerNote || ex.coachNote || ex.coachRating) more.open = true;
    card.append(nm, sub, ci, seg, reasonSel, more, pn, msg);
    pane.appendChild(card);
    paint();
  });
  allBtn.addEventListener('click', function () { rowsApi.forEach(function (r) { if (!r.state.att) { r.state.att = 'present'; r.paint(); } }); });
  if (!rowsApi.length) paintSum();
  const saveAll = document.createElement('button');
  saveAll.type = 'button'; saveAll.className = 'sq-att-saveall';
  saveAll.textContent = sqL('احفظ الحضور', 'Save attendance');
  saveAll.addEventListener('click', async function () {
    saveAll.disabled = true;
    let ok = 0, bad = 0;
    for (const r of rowsApi) { if (!r.state.att) continue; if (await r.save()) ok++; else bad++; }
    saveAll.disabled = false;
    saveAll.textContent = bad ? sqL('تعذّر حفظ ' + bad, bad + ' not saved') : sqL('حُفظ ' + ok + ' ✓', ok + ' saved ✓');
  });
  pane.appendChild(saveAll);
  const hint = document.createElement('p');
  hint.className = 'hint-text';
  hint.textContent = sqL('يُسجَّل هنا التقييم والنبض والحرق للاعب، ويمكن للاعب أيضًا التسجيل بنفسه من تبويب اليوم. كل ذلك يدخل في التقارير والترتيب.', 'Rating, HR and burn are logged here; players can also log their own from Today. All feeds reports and rankings.');
  pane.appendChild(hint);
}


/* تقارير الفريق والترتيب (طباعة وتصدير) — في features/squad-reports.js */
initSquadReports({ renderSquad, sqAbsenceName, sqTests, sqTestName, sqTestLevel, sqTestBetter, sqTestResults, sqL, sqGroups, getLang: function () { return lang; }, getSquadCurrent: function () { return squadCurrent; }, getSquadLogs: function () { return squadLogs; } });
let squadTestId = '';
let squadTestDate = '';

function renderSquadTests(pane) {
  const sq = squadCurrent;
  const canEdit = sqIsCoach();
  const tests = sqTests(sq);
  const nameOf = function (e) { return (sq.memberNames || {})[e] || e.split('@')[0]; };
  if (!squadTestId || !tests.some(function (x) { return x.id === squadTestId; })) squadTestId = tests[0] ? tests[0].id : '';
  const cur = tests.filter(function (x) { return x.id === squadTestId; })[0];

  /* 283 على التصميم: العنوان، شرائح الاختبارات، صورة، ثم الترتيب */
  const make = function (tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const pic = function (x) {
    const n = (pv(x.name) + ' ' + x.id).toLowerCase();
    return 'assets/c/' + (/beep|بيب|30|sprint|سرعة|عدو/.test(n) ? 'run-beep' : /jump|قفز|وثب|cmj/.test(n) ? 'bio-jump' : /agil|رشاق|shuttle/.test(n) ? 'lib-c-agility' : 'lib-p-running') + '.webp';
  };
  const head = make('div', 'tt-head');
  const rows = cur ? sqTestBoard(cur) : [];
  head.appendChild(make('h3', 'tt-title', sqL('اختبارات الفريق', 'Squad tests')));
  if (!tests.length) {
    head.appendChild(make('p', 'hint-text', canEdit ? sqL('لا توجد اختبارات بعد. أضف اختبارًا جاهزًا أو أنشئ اختبارًا بمقياسك.', 'No tests yet. Add a ready-made test or build your own ruler.') : sqL('لا توجد اختبارات بعد.', 'No tests yet.')));
  } else {
    head.appendChild(make('p', 'tt-sub', sqTestName(cur) + sqL(' · آخر قياس', ' · latest')));
    const chips = make('div', 'tt-chips');
    tests.forEach(function (x) {
      const c = make('button', 'tt-chip' + (x.id === squadTestId ? ' on' : ''), sqTestName(x));
      c.type = 'button';
      c.setAttribute('aria-pressed', String(x.id === squadTestId));
      c.addEventListener('click', function () { squadTestId = x.id; renderSquad(); });
      chips.appendChild(c);
    });
    head.appendChild(chips);
    const hero = make('div', 'tt-hero');
    const img = make('img'); img.src = pic(cur); img.alt = '';
    hero.appendChild(img);
    head.appendChild(hero);
  }
  pane.appendChild(head);

  /* النتايج والترتيب (الكل يشوف — تحدّي) */
  if (cur) {
    const board = make('div', 'tt-list');
    if (!rows.length) board.appendChild(make('p', 'hint-text', sqL('لا توجد نتائج بعد.', 'No results yet.')));
    rows.forEach(function (r) {
      const row = make('div', 'tt-row' + (r.rank === 1 ? ' first' : '') + (r.email === sqMe() ? ' me' : ''));
      const face = make('img'); face.src = pic(cur); face.alt = '';
      const txt = make('span');
      let move = sqL('أول قياس', 'first result');
      if (r.delta !== null) move = r.delta === 0 ? sqL('ثابت', 'steady') : (sqTestBetter(cur, r.last, r.prev) ? sqL('تحسّن ', 'improved ') : sqL('تراجع ', 'down ')) + Math.abs(r.delta) + ' ' + cur.unit;
      const lvl = sqTestLevel(cur, r.best);
      const small = make('small', '', move);
      const tag = make('i', '', ' · ' + lvl[lang]); tag.style.color = lvl.color;
      small.appendChild(tag);
      txt.append(make('b', '', r.rank + ' · ' + nameOf(r.email)), small);
      row.append(face, txt, make('em', '', r.best + ' ' + cur.unit));
      board.appendChild(row);
    });
    pane.appendChild(board);
  }

  if (cur && canEdit) {
    const go = make('button', 'tt-go', sqL('سجّل اختبارًا', 'Record a test'));
    go.type = 'button';
    go.addEventListener('click', function () {
      const rec = document.getElementById('tt-record');
      if (rec) rec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    pane.appendChild(go);
  }

  if (!canEdit) return;

  /* تسجيل نتايج */
  if (cur) {
    const rec = document.createElement('div');
    rec.className = 'sq-comp';
    rec.id = 'tt-record';
    const rh = document.createElement('h3'); rh.textContent = sqL('سجّل نتايج ', 'Record results · ') + sqTestName(cur); rec.appendChild(rh);
    const dl = document.createElement('label'); dl.className = 'plan-field'; dl.textContent = sqL('تاريخ الاختبار', 'Test date');
    const di = document.createElement('input'); di.type = 'date'; di.max = todayStamp; di.value = squadTestDate || todayStamp;
    di.addEventListener('change', function () { squadTestDate = di.value || todayStamp; renderSquad(); });
    dl.appendChild(di); rec.appendChild(dl);
    const date = squadTestDate || todayStamp;
    const inputs = {};
    (sq.members || []).forEach(function (e) {
      const ex = squadLogs.filter(function (l) { return l.email === e && l.date === date; })[0];
      const row = document.createElement('label'); row.className = 'sq-test-in';
      const sp = document.createElement('span'); sp.textContent = nameOf(e);
      const inp = document.createElement('input'); inp.type = 'number'; inp.inputMode = 'decimal'; inp.step = 'any';
      inp.value = ex && ex.tests && ex.tests[cur.id] !== undefined ? ex.tests[cur.id] : '';
      inp.placeholder = cur.unit;
      inputs[e] = inp;
      row.append(sp, inp); rec.appendChild(row);
    });
    const save = document.createElement('button'); save.type = 'button'; save.textContent = sqL('حفظ النتايج', 'Save results');
    const msg = document.createElement('span'); msg.className = 'sq-att-msg';
    save.addEventListener('click', async function () {
      let n = 0;
      for (const e of (sq.members || [])) {
        const raw = inputs[e].value.trim();
        if (raw === '' || !isFinite(Number(raw))) continue;
        const ex = squadLogs.filter(function (l) { return l.email === e && l.date === date; })[0];
        const row = { email: e, name: nameOf(e), date: date, tests: { [cur.id]: Number(raw) }, updatedAt: new Date().toISOString(), testsBy: sqMe() };
        if (!ex) { row.doneCount = 0; row.total = 1; row.coachOnly = true; row.testOnly = true; }
        try {
          await sqWriteLog(setDoc, db, sq.id, row);
          const merged = Object.assign({}, ex || {}, row, { tests: Object.assign({}, (ex && ex.tests) || {}, row.tests) });
          squadLogs = squadLogs.filter(function (l) { return !(l.email === e && l.date === date); }).concat([merged]);
          n++;
        } catch (error) { msg.textContent = problemText(error); return; }
      }
      msg.textContent = sqL('حُفظت ' + n + ' نتيجة ✓', n + ' saved ✓');
      renderSquad();
    });
    rec.append(save, msg);
    pane.appendChild(rec);
  }

  /* إدارة الاختبارات */
  const mg = document.createElement('div');
  mg.className = 'sq-comp';
  const mh = document.createElement('h3'); mh.textContent = sqL('إضافة وإدارة الاختبارات', 'Add & manage tests'); mg.appendChild(mh);
  const tsel = document.createElement('select');
  const t0 = document.createElement('option'); t0.value = ''; t0.textContent = sqL('+ اختبار جاهز…', '+ Ready-made test…'); tsel.appendChild(t0);
  SQ_TEST_TEMPLATES.forEach(function (x, i) { const o = document.createElement('option'); o.value = String(i); o.textContent = x.name[lang] + ' (' + x.unit + ')'; tsel.appendChild(o); });
  tsel.addEventListener('change', async function () {
    if (tsel.value === '') return;
    const x = SQ_TEST_TEMPLATES[Number(tsel.value)];
    const nt = { id: 't' + Math.random().toString(36).slice(2, 7), name: { ar: x.name.ar, en: x.name.en }, unit: x.unit, better: x.better, min: x.min, max: x.max };
    if (await sqSaveTestsData(tests.concat([nt]))) { squadTestId = nt.id; renderSquad(); }
  });
  mg.appendChild(tsel);
  const cust = document.createElement('details'); cust.className = 'sq-group-card';
  const cs = document.createElement('summary'); cs.textContent = sqL('+ اختبار بمسطرتي', '+ Custom test with my own ruler'); cust.appendChild(cs);
  const f = {};
  [['name', sqL('اسم الاختبار', 'Test name'), 'text'], ['unit', sqL('الوحدة (ث، سم، كجم، عدّة...)', 'Unit (s, cm, kg, reps...)'), 'text'], ['min', sqL('أضعف قيمة على المسطرة', 'Weakest value on the ruler'), 'number'], ['max', sqL('أقوى قيمة على المسطرة', 'Best value on the ruler'), 'number']].forEach(function (d) {
    const l = document.createElement('label'); l.className = 'plan-field'; l.textContent = d[1];
    const i = document.createElement('input'); i.type = d[2]; if (d[2] === 'number') { i.step = 'any'; i.inputMode = 'decimal'; }
    f[d[0]] = i; l.appendChild(i); cust.appendChild(l);
  });
  const bl = document.createElement('label'); bl.className = 'plan-field'; bl.textContent = sqL('الأحسن', 'Better is');
  const bsel = document.createElement('select');
  [['high', sqL('الأعلى أحسن (عدّات، مسافة، وزن)', 'Higher is better')], ['low', sqL('الأقل أحسن (زمن العدو)', 'Lower is better (time)')]].forEach(function (o) { const op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; bsel.appendChild(op); });
  bl.appendChild(bsel); cust.appendChild(bl);
  const addc = document.createElement('button'); addc.type = 'button'; addc.textContent = sqL('أضف الاختبار', 'Add test');
  const cm = document.createElement('span'); cm.className = 'sq-att-msg';
  addc.addEventListener('click', async function () {
    const nm = f.name.value.trim(), mn = Number(f.min.value), mx = Number(f.max.value);
    if (!nm || f.min.value === '' || f.max.value === '' || !isFinite(mn) || !isFinite(mx) || mx === mn) { cm.textContent = sqL('اكتب الاسم وقيمتين مختلفتين للمسطرة', 'Enter a name and two different ruler values'); return; }
    const lo = Math.min(mn, mx), hi = Math.max(mn, mx);
    const nt = { id: 't' + Math.random().toString(36).slice(2, 7), name: nm, unit: f.unit.value.trim() || '', better: bsel.value, min: lo, max: hi };
    if (await sqSaveTestsData(tests.concat([nt]))) { squadTestId = nt.id; renderSquad(); }
  });
  cust.append(addc, cm);
  mg.appendChild(cust);
  tests.forEach(function (x) {
    const row = document.createElement('div'); row.className = 'sq-test-manage';
    const sp = document.createElement('span'); sp.textContent = sqTestName(x) + ' · ' + x.min + '–' + x.max + ' ' + x.unit;
    const del = document.createElement('button'); del.type = 'button'; del.className = 'link sq-del'; del.textContent = sqL('امسح', 'Delete');
    del.addEventListener('click', async function () {
      if (!window.confirm(sqL('هل تحذف هذا الاختبار؟ ستبقى النتائج المسجلة في سجلات اللاعبين لكنها لن تظهر.', 'Delete this test? Recorded results stay in logs but are hidden.'))) return;
      if (await sqSaveTestsData(tests.filter(function (y) { return y.id !== x.id; }))) renderSquad();
    });
    row.append(sp, del); mg.appendChild(row);
  });
  if (sqIsLead(sq)) pane.appendChild(mg);

  /* طباعة */
  if (tests.length) {
    const pr = document.createElement('div'); pr.className = 'sq-comp';
    const ph = document.createElement('h3'); ph.textContent = sqL('طباعة الاختبارات', 'Print tests'); pr.appendChild(ph);
    const mkb = function (label, kind, sec) {
      const b = document.createElement('button'); b.type = 'button'; b.className = sec ? 'secondary' : ''; b.textContent = label;
      b.addEventListener('click', function () { if (window.ADAM_PRINT) window.ADAM_PRINT.open(sqBuildTestsDoc(kind)); });
      pr.appendChild(b);
    };
    mkb(sqL('ورقة تسجيل فاضية + مسطرة (للميدان)', 'Blank score sheet + ruler (for the field)'), 'blank', true);
    mkb(sqL('النتايج والترتيب وإجمالي النتايج', 'Results, rankings & totals'), 'results', false);
    pane.appendChild(pr);
  }
}

/* مجموعات الفريق ومنافساتها ومن يرى البرنامج — في features/squad-groups.js */
initSquadScore({ setDoc, db, problemText, sqIsLead, sqIsCoach, sqMe, sqTestName, renderSquad, getLang: function () { return lang; }, getSquadCurrent: function () { return squadCurrent; }, getSquadLogs: function () { return squadLogs; }, viewerFemale: function () { return !currentProviderEmail && !!clientRecord && (clientRecord.gender === 'female' || clientRecord.gender === 'f'); } });
initSquadGroups({ setDoc, db, t, fill, problemText, sqIsCoach, sqIsLead, sqMe, sqSeasonNow, sqPhaseName, renderSquad, sqLogStatus, planDocId, getLang: function () { return lang; }, getSquadCurrent: function () { return squadCurrent; }, getSquadLogs: function () { return squadLogs; }, getSquadPlan: function () { return squadPlan; } });

/* ---------- اللاعبين (المدرب): الحضور والحمل ---------- */
function renderSquadPlayers(pane) {
  const sq = squadCurrent;
  const intro = document.createElement('p');
  intro.className = 'hint-text';
  intro.textContent = t('sq_acwr_hint');
  pane.appendChild(intro);
  const table = document.createElement('div');
  table.className = 'sq-players';
  (sq.members || []).forEach(function (email) {
    const st = sqLoadStats(squadLogs, email);
    const row = document.createElement('div');
    row.className = 'sq-player flag-' + st.flag;
    const name = document.createElement('div');
    name.className = 'sq-player-name';
    name.textContent = (sq.memberNames || {})[email] || email;
    const meta = document.createElement('div');
    meta.className = 'sq-player-meta';
    meta.textContent = [
      fill('sq_p_sessions', { n: st.sessions28 }),
      fill('sq_p_acute', { n: st.acute }),
      fill('sq_p_chronic', { n: st.chronic }),
      st.acwr === null ? t('sq_p_nodata') : 'ACWR ' + st.acwr.toFixed(2)
    ].join(' · ');
    const flag = document.createElement('span');
    flag.className = 'sq-flag';
    flag.textContent = t('sq_flag_' + st.flag);
    const chat = document.createElement('button');
    chat.type = 'button'; chat.className = 'link';
    chat.textContent = t('coach_chat_btn');
    chat.addEventListener('click', function () { openChatThread(email, sqScreen(), name.textContent); });
    const logBtn = document.createElement('button');
    logBtn.type = 'button'; logBtn.className = 'link';
    logBtn.textContent = t('sq_log_for');
    logBtn.addEventListener('click', function () {
      const open = row.querySelector('.sq-logfor');
      if (open) { open.remove(); return; }
      row.appendChild(sqLogForForm(email, name.textContent));
    });
    const noteBtn = document.createElement('button');
    noteBtn.type = 'button'; noteBtn.className = 'link';
    noteBtn.textContent = t('sq_note_btn');
    noteBtn.addEventListener('click', function () {
      squadTalkAbout = email;
      squadTab = 'talk';
      renderSquad();
    });
    const rm = document.createElement('button');
    rm.type = 'button'; rm.className = 'link sq-del';
    rm.textContent = t('sq_remove_member');
    rm.addEventListener('click', async function () {
      const members = (sq.members || []).filter(function (x) { return x !== email; });
      await setDoc(doc(db, 'squads', sq.id), { members: members }, { merge: true });
      sq.members = members;
      renderSquad();
    });
    const actions = document.createElement('div');
    actions.className = 'sq-player-actions';
    actions.append(flag, chat, logBtn, noteBtn);
    if (sqIsLead(sq)) actions.appendChild(rm);
    const notesN = squadTalk.filter(function (x) { return x.about === email; }).length;
    if (notesN) {
      const nb = document.createElement('span');
      nb.className = 'sq-notes-n';
      nb.textContent = fill('sq_notes_n', { n: notesN });
      actions.appendChild(nb);
    }
    row.append(name, meta, actions);
    table.appendChild(row);
  });
  pane.appendChild(table);
  if (!sqIsLead(sq)) return;
  /* إضافة لاعبين */
  const addBox = document.createElement('details');
  addBox.className = 'sq-new';
  const sum = document.createElement('summary');
  sum.textContent = t('sq_add_members');
  addBox.appendChild(sum);
  const pick = document.createElement('div');
  pick.className = 'sq-pick';
  addBox.appendChild(pick);
  const addBtn = document.createElement('button');
  addBtn.type = 'button'; addBtn.textContent = t('sq_add_btn');
  addBox.appendChild(addBtn);
  const addMsg = document.createElement('p');
  addMsg.className = 'sq-add-msg';
  addMsg.setAttribute('role', 'alert');
  addMsg.style.color = '#c0392b';
  addBox.appendChild(addMsg);
  addBox.addEventListener('toggle', async function () {
    if (!addBox.open || pick.childNodes.length) return;
    try {
      const snap = await fetchMyClientDocs();
      filterMyClients(snap.docs).filter(function (d) { return (sq.members || []).indexOf(d.id.toLowerCase()) === -1; }).forEach(function (d) {
        const lab = document.createElement('label');
        lab.className = 'sq-pick-row';
        const cb = document.createElement('input');
        cb.type = 'checkbox'; cb.value = d.id.toLowerCase(); cb.setAttribute('data-name', d.data().name || d.id);
        lab.append(cb, document.createTextNode(' ' + (d.data().name || d.id)));
        pick.appendChild(lab);
      });
    } catch (e) { /* تجاهل */ }
  });
  addBtn.addEventListener('click', async function () {
    const picked = Array.prototype.slice.call(pick.querySelectorAll('input:checked'));
    if (!picked.length) return;
    const members = (sq.members || []).concat(picked.map(function (cb) { return cb.value; }));
    const names = Object.assign({}, sq.memberNames || {});
    picked.forEach(function (cb) { names[cb.value] = cb.getAttribute('data-name'); });
    addMsg.textContent = '';
    try {
      await setDoc(doc(db, 'squads', sq.id), { members: members, memberNames: names }, { merge: true });
    } catch (e) {
      addMsg.textContent = t('sq_add_failed') + ' (' + ((e && (e.code || e.message)) || 'error') + ')';
      return;
    }
    notify(picked.map(function (cb) { return cb.value; }), 'squad_joined', { target: 'squad', about: sq.id, aboutName: sq.name, params: function () { return { name: sq.name }; } });
    sq.members = members; sq.memberNames = names;
    renderSquad();
  });
  pane.appendChild(addBox);
}

/* ---------- الجهاز الفني: نقاش + ملاحظات + اقتراحات ---------- */
let squadTalkAbout = '';

function renderSquadTalk(pane) {
  const sq = squadCurrent;
  const lead = sqIsLead(sq);

  /* الكتابة */
  const box = document.createElement('div');
  box.className = 'sq-talk-new';
  const kinds = document.createElement('div');
  kinds.className = 'sq-kinds';
  let kind = 'note';
  const kindBtns = ['note', 'suggest'].filter(function (k) { return k === 'note' || !lead; }).map(function (k) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cl-chip' + (k === kind ? ' on' : '');
    b.textContent = t('sq_kind_' + k);
    b.addEventListener('click', function () {
      kind = k;
      kindBtns.forEach(function (x) { x.classList.toggle('on', x === b); });
      area.placeholder = t('sq_talk_ph_' + k);
    });
    kinds.appendChild(b);
    return b;
  });
  const about = document.createElement('select');
  const all = document.createElement('option');
  all.value = ''; all.textContent = t('sq_about_team');
  about.appendChild(all);
  (sq.members || []).forEach(function (email) {
    const o = document.createElement('option');
    o.value = email; o.textContent = (sq.memberNames || {})[email] || email;
    about.appendChild(o);
  });
  about.value = squadTalkAbout || '';
  squadTalkAbout = '';
  const area = document.createElement('textarea');
  area.rows = 3;
  area.placeholder = t('sq_talk_ph_note');
  const send = document.createElement('button');
  send.type = 'button';
  send.textContent = t('sq_talk_send');
  send.addEventListener('click', async function () {
    const text = area.value.trim();
    if (!text) return;
    send.disabled = true;
    try {
      await sqPostTalk({ kind: kind, text: text, about: about.value, aboutName: about.value ? ((sq.memberNames || {})[about.value] || about.value) : '' });
      area.value = '';
      document.getElementById('squad-msg').textContent = t(kind === 'suggest' ? 'sq_suggest_sent' : 'sq_note_sent');
      renderSquad();
    } catch (error) {
      document.getElementById('squad-msg').textContent = problemText(error);
    }
    send.disabled = false;
  });
  box.append(kinds, about, area, send);
  pane.appendChild(box);

  /* فلتر: الكل / اقتراحات مستنية / عن لاعب */
  const list = document.createElement('div');
  list.className = 'sq-talk-list';
  if (!squadTalk.length) {
    const empty = document.createElement('p');
    empty.className = 'hint-text';
    empty.textContent = t('sq_talk_empty');
    list.appendChild(empty);
  }
  squadTalk.forEach(function (item) {
    const card = document.createElement('div');
    card.className = 'sq-talk ' + item.kind + (item.status ? ' st-' + item.status : '');
    const head = document.createElement('div');
    head.className = 'sq-talk-head';
    const av = document.createElement('div');
    chatAvatar(av, item.authorName, chatPhotoCache['p:' + item.author] || '', 'dm');
    const who = document.createElement('div');
    who.className = 'sq-talk-who';
    const nm = document.createElement('strong');
    nm.textContent = item.authorName + (item.authorSpec ? ' · ' + specialtyName(item.authorSpec, lang) : '');
    const when = document.createElement('span');
    when.textContent = chatListTime(item.createdAt) + (item.aboutName ? ' · ' + fill('sq_about_x', { name: item.aboutName }) : '');
    who.append(nm, when);
    head.append(av, who);
    if (item.kind === 'suggest') {
      const tag = document.createElement('span');
      tag.className = 'sq-talk-tag';
      tag.textContent = t('sq_st_' + (item.status || 'pending'));
      head.appendChild(tag);
    }
    card.appendChild(head);
    const body = document.createElement('p');
    body.className = 'sq-talk-text';
    body.textContent = item.text || '';
    card.appendChild(body);
    if (item.change && item.change.date) {
      const ch = document.createElement('p');
      ch.className = 'sq-talk-change';
      ch.textContent = fill('sq_change_line', { date: item.change.date, tpl: item.change.tplName || item.change.tpl || t('sq_rest_day') });
      card.appendChild(ch);
    }
    if (lead && item.kind === 'suggest' && (item.status || 'pending') === 'pending') {
      const acts = document.createElement('div');
      acts.className = 'sq-talk-acts';
      const yes = document.createElement('button');
      yes.type = 'button'; yes.className = 'sq-yes'; yes.textContent = t('sq_approve');
      yes.addEventListener('click', function () { sqDecide(item, true); });
      const no = document.createElement('button');
      no.type = 'button'; no.className = 'secondary sq-no'; no.textContent = t('sq_reject');
      no.addEventListener('click', function () { sqDecide(item, false); });
      acts.append(yes, no);
      card.appendChild(acts);
    }
    list.appendChild(card);
  });
  pane.appendChild(list);
}

/* المدرب أو المساعد بيسجّل جلسة للاعب (لو اللاعب مامعاهوش موبايل في التمرين) */
function sqLogForForm(email, playerName) {
  const sq = squadCurrent;
  const box = document.createElement('div');
  box.className = 'sq-logfor';
  const existing = squadLogs.filter(function (l) { return l.email === email && l.date === todayStamp; })[0] || {};
  const fields = [['minutes', 'sq_f_minutes'], ['rpe', 'sq_f_rpe'], ['hr', 'sq_f_hr'], ['kcal', 'sq_f_kcal']];
  const inputs = {};
  const grid = document.createElement('div');
  grid.className = 'sq-session';
  fields.forEach(function (f) {
    const lab = document.createElement('label');
    lab.className = 'sq-field';
    lab.textContent = t(f[1]);
    const inp = document.createElement('input');
    inp.type = 'number'; inp.inputMode = 'decimal';
    inp.value = existing[f[0]] || '';
    inputs[f[0]] = inp;
    lab.appendChild(inp);
    grid.appendChild(lab);
  });
  const save = document.createElement('button');
  save.type = 'button';
  save.textContent = fill('sq_log_save', { name: playerName });
  save.addEventListener('click', async function () {
    const rpe = Number(inputs.rpe.value) || 0;
    const minutes = Number(inputs.minutes.value) || 0;
    const total = sqSessionsFor(sq).reduce(function (n, s) { return n + sqTemplateItems(s.tpl).length; }, 0);
    const row = Object.assign({}, existing, {
      email: email, name: playerName, date: todayStamp,
      rpe: inputs.rpe.value, minutes: inputs.minutes.value, hr: inputs.hr.value, kcal: inputs.kcal.value,
      load: rpe * minutes, total: existing.total || total, doneCount: existing.doneCount || total,
      loggedBy: sqMe(), updatedAt: new Date().toISOString()
    });
    try {
      await sqWriteLog(setDoc, db, sq.id, row);
      squadLogs = squadLogs.filter(function (l) { return !(l.email === email && l.date === todayStamp); }).concat([row]);
      document.getElementById('squad-msg').textContent = t('sq_saved');
      renderSquad();
    } catch (error) {
      document.getElementById('squad-msg').textContent = problemText(error);
    }
  });
  box.append(grid, save);
  return box;
}

/* features/squads.js */
runSquads2();

/* ---------- استشارة: جانب العميل ---------- */

/*
 * فريق العميل = المدرب الأساسي + أي متخصص اختاره في "فريقك". بنجيب
 * أسماءهم من مستندات providers عشان قائمة الاختيار والردود تبقى بأسماء
 * حقيقية مش إيميلات
 */
async function loadClientConsultTeam() {
  const clientDoc = await getDoc(doc(db, 'clients', clientEmail));
  const data = clientDoc.exists() ? clientDoc.data() : {};
  const team = data.team || {};
  const coachEmail = (data.coachEmail || COACH_EMAIL).toLowerCase();

  const members = [{ specialty: 'coach', email: coachEmail }];
  Object.keys(team).forEach(function (key) {
    const memberEmail = team[key];
    if (!memberEmail) return;
    const already = members.some(function (member) { return member.email === memberEmail; });
    if (!already) members.push({ specialty: key, email: memberEmail });
  });

  const providerDocs = await Promise.all(members.map(function (member) {
    return getDoc(doc(db, 'providers', member.email));
  }));

  clientConsultTeam = members.map(function (member, index) {
    const provider = providerDocs[index].exists() ? providerDocs[index].data() : {};
    const fallbackName = member.email === COACH_EMAIL.toLowerCase() ? t('platform_owner_label') : member.email;
    return {
      email: member.email,
      specialty: (provider.specialty || member.specialty),
      name: provider.name || fallbackName,
      photo: provider.photo || ''
    };
  });
}

/* features/client-home.js */
runClientHome1();

function applyPreviewDemo() {
  const hasWorkout = clientWeek.some(function (d) { return dayCount(d) > 0; });
  if (!hasWorkout) {
    const w = emptyWeek();
    const push = normalizeDay({ title: lang === 'en' ? 'Push' : 'دفع', sections: {
      warmup: [demoExercise('ex_cat_cow', 'قطة وبقرة', 'Cat-cow', 2, '10', '30')],
      main: [
        demoExercise('ex_barbell_bench_press', 'بنش برس بار', 'Barbell bench press', 4, '8', '90'),
        demoExercise('ex_dumbbell_shoulder_press', 'ضغط كتف دمبل', 'Dumbbell shoulder press', 3, '10'),
        demoExercise('ex_triceps_pushdown', 'ضغط ترايسبس كابل', 'Triceps pushdown', 3, '12')
      ],
      cardio: [demoExercise('ex_treadmill_running', 'جري على المشاية', 'Treadmill run', 1, '10 min')],
      flexibility: [demoExercise('ex_shoulder_stretch', 'إطالة الكتف', 'Shoulder stretch', 2, '30s', '20')]
    } });
    const pull = normalizeDay({ title: lang === 'en' ? 'Pull' : 'سحب', sections: {
      main: [
        demoExercise('ex_lat_pulldown', 'سحب أمامي', 'Lat pulldown', 4, '10'),
        demoExercise('ex_seated_cable_row', 'تجديف كابل جالس', 'Seated cable row', 3, '10'),
        demoExercise('ex_dumbbell_curl', 'باي دمبل', 'Dumbbell curl', 3, '12')
      ]
    } });
    const legs = normalizeDay({ title: lang === 'en' ? 'Legs' : 'رجل', sections: {
      main: [
        demoExercise('ex_barbell_back_squat', 'سكوات خلفي بار', 'Back squat', 4, '8', '120'),
        demoExercise('ex_leg_press', 'ضغط أرجل', 'Leg press', 3, '12'),
        demoExercise('ex_calf_raise', 'رفع السمانة', 'Calf raise', 3, '15', '45')
      ]
    } });
    const rest = normalizeDay({ rest: true });
    // السبت..الجمعة: 0=الأحد حسب ترتيب التطبيق، فبنوزّع على الأسبوع كله
    const order = [push, pull, legs, rest, push, pull, rest];
    for (let i = 0; i < 7; i++) w[i] = JSON.parse(JSON.stringify(order[i]));
    clientWeek = w;
    clientWeekCoach = w;
  }
  const hasNut = clientNutrition.week.some(function (d) { return nutritionDayCount(d) > 0; });
  if (!hasNut) {
    const f = function (id, ar, en, g, c, p, cb, fa) { return makeFoodItem({ id: id, ar: ar, en: en, c: c, p: p, cb: cb, f: fa }, g); };
    const day = function () {
      return {
        meals: {
          breakfast: [f('', 'بيض', 'Eggs', 150, 143, 12.6, 0.7, 9.5), f('', 'خبز بلدي', 'Baladi bread', 80, 270, 9, 55, 1.5)],
          lunch: [f('', 'صدور فراخ مشوية', 'Grilled chicken breast', 200, 165, 31, 0, 3.6), f('', 'أرز', 'Rice', 200, 130, 2.7, 28, 0.3)],
          dinner: [f('', 'زبادي', 'Yogurt', 200, 61, 3.5, 4.7, 3.3), f('', 'تونة', 'Tuna', 100, 116, 26, 0, 1)],
          snack: [f('', 'موز', 'Banana', 120, 89, 1.1, 23, 0.3)]
        }
      };
    };
    const n = emptyNutrition();
    n.targets = { kcal: 2200, protein: 150, carbs: 240, fat: 70 };
    n.week = [0, 1, 2, 3, 4, 5, 6].map(function () { return normalizeNutritionDay(day()); });
    clientNutrition = n;
    clientNutritionCoach = n;
  }
}

async function startClientPreview() {
  const user = auth.currentUser;
  if (!user || !user.email || !currentProviderEmail) return;
  previewMode = true;
  showScreen(clientScreen);
  paintPreviewBar();
  await loadClient(user.email.toLowerCase());
}

/* «أنا كعميل»: نفس شاشة العميل لكن ببيانات المدرب/المتخصص/العامل نفسه، من غير
   بيانات تجريبية. مفيش مستند عميل بيتعمل ليه تلقائي (touchClientActivity واقفة في الوضع ده)
   فمش هيظهر في قوايم العملاء ولا يدخل في فترة تجربة أو حظر. برنامجه بيتبني من
   «برنامجي بنفسي» وبيتحفظ تحت إيميله هو. */
async function startPersonalClient() {
  const user = auth.currentUser;
  if (!user || !user.email || !currentProviderEmail) return;
  previewMode = true;
  personalMode = true;
  showScreen(clientScreen);
  paintPreviewBar();
  await loadClient(user.email.toLowerCase());
}

let loadClientRetried = false;
let clientSeed = null;
async function loadClient(email) {
  clientEmail = email;
  progress.textContent = t('loading');
  try {
    /* الست قراءات مع بعض بدل واحدة ورا التانية: الاسم والتحية بيظهروا أسرع */
    const [workoutDoc, progressDoc, rehabDoc, nutritionDoc, activityDoc, meDoc] = await Promise.all([
      getDoc(doc(db, 'workouts', email)),
      getDoc(doc(db, 'progress', email)),
      getDoc(doc(db, 'rehab', email)),
      getDoc(doc(db, 'nutrition', email)),
      getDoc(doc(db, 'activity', email)),
      getDoc(doc(db, 'clients', email))
    ]);

    /* «آخر نشاط» بيتكتب بعد القراية مش قبلها: الكتابة قبلها كانت بتخلي القراية ترجع
       المستند فيه آخر نشاط بس من غير الاسم، فالتحية تبقى «أهلًا بيك» */
    touchClientActivity(email);
    const seed = (clientSeed && clientSeed.email === email) ? clientSeed.data : null;
    const meData = meDoc.exists() ? Object.assign({}, seed || {}, meDoc.data()) : seed;
    clientSport = (meData && meData.sport) ? meData.sport : '';
    clientName = (meData && meData.name) ? meData.name : '';
    // بيانات العميل الأساسية — الرئيسية والمساعد الذكي بيقروا منها
    clientRecord = meData;
    if (!previewMode) renderFinishBanner(clientRecord, email);
    brandCall('apply', previewMode ? currentProviderEmail : ((clientRecord && clientRecord.coachEmail) || COACH_EMAIL).toLowerCase());
    /* لغة العميل بتتحفظ عشان فريق الذكاء الاصطناعي يكتبله بلغته */
    if (!previewMode && clientRecord && clientRecord.lang !== lang) saveClientLang(email);
    clientActivity = (activityDoc.exists() && Array.isArray(activityDoc.data().entries))
      ? activityDoc.data().entries : [];

    clientWeek = normalizeWeek(workoutDoc.exists() ? workoutDoc.data().week : null);
    playlistFill('client', workoutDoc.exists() ? workoutDoc.data().playlist : '');
    renderClientPlanCard().catch(function () {});
    clientRehab = normalizeRehab(rehabDoc.exists() ? rehabDoc.data() : null);
    clientNutrition = normalizeNutrition(nutritionDoc.exists() ? nutritionDoc.data() : null);
    clientWeekCoach = clientWeek;
    clientNutritionCoach = clientNutrition;
    await loadSelfProgram(email);
    applySelfProgram();
    if (previewMode && !personalMode) applyPreviewDemo();
    await physioLoadClient(email);
    // العلامات القديمة كانت أرقام تخص القائمة الواحدة؛ بنحولها لقسم "التمرين الأساسي"
    const rawDone = (progressDoc.exists() && progressDoc.data().date === today)
      ? (progressDoc.data().done || [])
      : [];
    progressHistory = (progressDoc.exists() && Array.isArray(progressDoc.data().history))
      ? progressDoc.data().history : [];
    clientSessions = (progressDoc.exists() && Array.isArray(progressDoc.data().sessions))
      ? progressDoc.data().sessions : [];
    sessionClockResume();
    engRehabHistory = (progressDoc.exists() && Array.isArray(progressDoc.data().rehabHistory))
      ? progressDoc.data().rehabHistory : [];

    // لو بدأ جلسة النهاردة، نكمّل عليها مهما كان اليوم اللي اختاره
    if (progressDoc.exists() && progressDoc.data().date === today
        && typeof progressDoc.data().day === 'number') {
      sessionDay = progressDoc.data().day;
    } else {
      sessionDay = todayIndex;
    }
    clientDay = sessionDay;
    clientSession = -1;

    doneToday = rawDone.map(function (entry) {
      return (typeof entry === 'number') ? ('main:' + entry) : String(entry);
    });

    clientWatchToday = (progressDoc.exists() && progressDoc.data().watchToday && progressDoc.data().watchToday.date === today)
      ? progressDoc.data().watchToday : null;

    actualSetsToday = (progressDoc.exists() && progressDoc.data().date === today && progressDoc.data().actualSets)
      ? progressDoc.data().actualSets : {};
    liftLast = (progressDoc.exists() && progressDoc.data().liftLast) || {};

    setsDoneToday = (progressDoc.exists() && progressDoc.data().date === today && progressDoc.data().setsDone)
      ? progressDoc.data().setsDone : {};
    rehabSetsDoneToday = (progressDoc.exists() && progressDoc.data().rehabDate === today && progressDoc.data().rehabSetsDone)
      ? progressDoc.data().rehabSetsDone : {};

    /* برامج اتسجلت قبل السبحة: التمرين المعلّم خلصان = كل مجموعاته خلصت */
    doneToday.forEach(function (key) {
      if (setsDoneToday[key] === undefined) setsDoneToday[key] = -1;
    });

    rehabDoneToday = (progressDoc.exists() && progressDoc.data().rehabDate === today && Array.isArray(progressDoc.data().rehabDone))
      ? progressDoc.data().rehabDone : [];
    rehabActualSetsToday = (progressDoc.exists() && progressDoc.data().rehabDate === today && progressDoc.data().rehabActualSets)
      ? progressDoc.data().rehabActualSets : {};

    await loadFoodLog(email);
    await loadClientHealth(email);
    /* حلقات ADAM + الصحاب — بيحمّلوا لوحدهم ومابيأخروش الشاشة */
    engInit(email);
    socInit();
    chalInit();
    // إعدادات المساعد الذكي — العميل محتاجها عشان يعرف مفعّل ولا لأ
    fetchWelcomeSettings().catch(function () {});

    const hasRehab = rehabHasContent(clientRehab);
    const hasNutrition = nutritionHasContent(clientNutrition);
    /* التأهيل ظاهر دايمًا في الشريط — لو مفيش برنامج بيفتح صفحة إرشاد (مش بيختفي) */
    ctabRehab.classList.toggle('hidden', false);
    ctabNutrition.classList.toggle('hidden', false);
    const ctabPhysioEl = document.getElementById('ctab-physio');
    if (ctabPhysioEl) ctabPhysioEl.classList.toggle('hidden', !physioHasContent(clientPhysio));
    // شريط التابات نفسه كان بيتخفي بالكامل لو مفيش تأهيل أو تغذية —
    // ده كان بيمنع الوصول لتابات "نشاطي" و"الكلاس" و"المتجر" كمان
    // (مالهاش علاقة بالتأهيل/التغذية) لو العميل لسه ملوش برنامج منهم.
    // التاب الوحيد اللي فعلاً لازم يتخفي هو تاب التمرين الأساسي نفسه
    // لو مفيش أي محتوى خالص (تمرين ولا تأهيل ولا تغذية)
    // الشريط السفلي بيتبني بعد ما نعرف عنده تأهيل وتغذية ولا لأ
    renderAppbar();
    setClientMode('home');
    setTimeout(function () { tourMaybe('client'); }, 1200);
    setTimeout(function () { teamInviteMaybe(email).catch(function () {}); }, 2500);

    renderSafetyBanner();
    renderCycleCard();
    showClientDay();
    showClientRehab();
    showClientNutrition();
    showClientActivity();
    refreshClientConsultBadge();
    loadClientRetried = false;
  } catch (error) {
    progress.textContent = problemText(error);
    console.error('loadClient:', error);
    /* أوقات أول قراية من Firestore بتفشل وقت فتح الصفحة؛ كانت بتسيب الرئيسية من غير اسم
       ولا برنامج. نجرب مرة كمان بعد ثانية ونص، ولو فشلت تاني نقول للعميل على الرئيسية */
    if (!loadClientRetried && clientEmail === email) {
      loadClientRetried = true;
      setTimeout(function () { if (clientEmail === email) loadClient(email); }, 1500);
      return;
    }
    const hello = document.getElementById('home-hello');
    if (hello) hello.textContent = t('problem') + (error.code || error.message);
  }
}

/* الرئيسية المعتمدة (52): أيام الأسبوع تفتح تمرين اليوم المختار */
window.__adamFem = function () {
  /* بعد الخروج نعرف صورة المذكر أو المؤنث من آخر حساب على الجهاز */
  try {
    if (clientRecord && clientRecord.gender) localStorage.setItem('adam-sex', injuryMapSex());
    else return localStorage.getItem('adam-sex') === 'female';
  } catch (e) { /* تجاهل */ }
  return injuryMapSex() === 'female';
};
window.__adamDash = function () {
  renderClientDash({
    db: db, t: t, days: days, todayIndex: todayIndex, week: clientWeek, email: clientEmail,
    teamEmails: clientRecord ? teamEmailsOf(clientRecord) : [], noteId: consultNoteDocId,
    openDay: function (idx) {
      const tab = document.getElementById('ctab-training');
      if (tab) tab.click();
      clientDay = idx;
      clientSession = -1;
      showClientDays();
      window.scrollTo(0, 0);
    }
  });
};

function showClientDays() {
  renderDial('client-ring', 'client-dc-day', 'client-dc-sub', clientWeek, clientDay, function (index) {
    clientDay = index;
    clientSession = -1;
    showClientDay();
  }, clientDialDescribe);
  renderWeekStreak();
}

/* الحصة المعروضة كيوم لوحده { title, sections, time, sport } */
function clientView() {
  const list = daySessions(clientWeek[clientDay]);
  if (clientSession < 0 || clientSession >= list.length) clientSession = 0;
  return list[clientSession] || { title: '', sections: blankSections() };
}

function renderClientSessionTabs(day, isActive) {
  const box = document.getElementById('client-session-tabs');
  if (!box) return;
  box.innerHTML = '';
  const multi = hasManySessions(day) && !day.rest;
  box.classList.toggle('hidden', !multi);
  if (!multi) return;
  daySessions(day).forEach(function (session, index) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'session-tab' + (index === clientSession ? ' on' : '');
    tab.dataset.session = String(index);
    if (isActive && sessionIsDone(session, index)) tab.classList.add('done');

    const num = document.createElement('span');
    num.className = 'session-num';
    num.textContent = index + 1;
    tab.appendChild(num);

    const text = document.createElement('span');
    text.className = 'session-tab-text';
    const name = document.createElement('strong');
    name.textContent = sessionLabel(session, index);
    text.appendChild(name);
    if (session.time) {
      const time = document.createElement('small');
      time.textContent = prettyTime(session.time);
      text.appendChild(time);
    }
    tab.appendChild(text);

    tab.addEventListener('click', function () {
      if (clientSession === index) return;
      clientSession = index;
      showClientDay();
    });
    box.appendChild(tab);
  });
}

function saveProgress() {
  /* الحصص التانية مش معروضة دلوقتي — علاماتها تفضل زي ما هي */
  const shown = clientPrefix();
  const done = doneToday.filter(function (key) {
    const match = /^s\d+\|/.exec(key);
    return (match ? match[0] : '') !== shown;
  });
  clientSections.querySelectorAll('li.done').forEach(function (item) {
    if (item.dataset.key && done.indexOf(item.dataset.key) === -1) done.push(item.dataset.key);
  });
  doneToday = done;

  /*
   * history = الأيام اللي العميل خلّص فيها تمرين، بصيغة YYYY-MM-DD.
   * من غيرها ترتيب الأسبوع في الكلاس مش هيكون له معنى، لأن المستند
   * بيحتفظ بآخر يوم بس. بنحتفظ بآخر 60 يوم ونشيل التكرار.
   */
  if (done.length && progressHistory.indexOf(todayStamp) === -1) {
    progressHistory.push(todayStamp);
  }
  if (!done.length) {
    progressHistory = progressHistory.filter(function (d) { return d !== todayStamp; });
  }
  if (progressHistory.length > 60) {
    progressHistory = progressHistory.slice(-60);
  }

  setDoc(doc(db, 'progress', clientEmail), {
    date: today,
    day: sessionDay,
    done: done,
    history: progressHistory,
    actualSets: actualSetsToday,
    setsDone: setsDoneToday
  }, { merge: true });
  engRefreshSoon();
}

function saveRehabProgress() {
  /* أيام التأهيل — عشان حلقة التمرين تتحسب في الأيام اللي فاتت كمان */
  engRehabHistory = engRehabHistory.filter(function (d) { return d !== todayStamp; });
  if (rehabDoneToday.length) engRehabHistory.push(todayStamp);
  engRehabHistory = engRehabHistory.slice(-60);
  setDoc(doc(db, 'progress', clientEmail), {
    rehabDate: today,
    rehabDone: rehabDoneToday,
    rehabActualSets: rehabActualSetsToday,
    rehabSetsDone: rehabSetsDoneToday,
    rehabHistory: engRehabHistory
  }, { merge: true });
  engRefreshSoon();
}

function renderWeekStreak() {
  const dots = document.getElementById('ws-dots');
  const note = document.getElementById('ws-note');
  if (!dots || !note) return;
  dots.innerHTML = '';

  const stamps = weekDates();
  const mini = daysMini();
  let planned = 0;
  let done = 0;

  clientWeek.forEach(function (day, index) {
    const hasPlan = !day.rest && dayCount(day) > 0;
    /* اليوم الحالي بيتحسب من الشاشة نفسها عشان العلامة تتحرك فورًا */
    const isDone = (index === todayIndex)
      ? wholeDayDone(clientWeek[sessionDay] || day)
      : progressHistory.indexOf(stamps[index]) !== -1;

    if (hasPlan) planned += 1;
    if (hasPlan && isDone) done += 1;

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'ws-dot';
    if (!hasPlan) dot.classList.add('off');
    else if (isDone) dot.classList.add('on');
    else if (index < todayIndex) dot.classList.add('missed');
    if (index === todayIndex) dot.classList.add('today');
    if (index === clientDay) dot.classList.add('sel');

    const mark = document.createElement('span');
    mark.className = 'ws-mark';
    if (hasPlan && isDone) {
      mark.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12.5 9.5 18 20 6.5"></polyline></svg>';
    }
    dot.appendChild(mark);

    const label = document.createElement('span');
    label.className = 'ws-label';
    label.textContent = mini[index];
    dot.appendChild(label);

    dot.addEventListener('click', function () {
      clientDay = index;
      clientSession = -1;
      showClientDay();
    });

    dots.appendChild(dot);
  });

  note.textContent = planned
    ? fill('week_streak_note', { a: done, b: planned })
    : t('week_streak_empty');
  note.classList.toggle('all-done', planned > 0 && done >= planned);
}

/* features/client-home.js */
runClientHome2();

/* ---------- برنامج العميل الخاص (بيتحفظ في checkins/{email}) ---------- */

async function loadSelfProgram(email) {
  selfWeekData = null; selfNutData = null;
  try {
    const snap = await getDoc(doc(db, 'checkins', email));
    if (snap.exists()) {
      selfWeekData = snap.data().selfWeek || null;
      selfNutData = snap.data().selfNutrition || null;
    }
  } catch (error) { /* مش مشكلة — البرنامج الخاص اختياري */ }
}

/* أيام المدرب الفاضية بتتملي من برنامج العميل الخاص */
function applySelfProgram() {
  const sw = normalizeWeek(selfWeekData);
  clientWeek = clientWeekCoach.map(function (day, i) {
    if (dayHasPlan(day) || !dayHasPlan(sw[i])) return day;
    sw[i].own = true;
    return sw[i];
  });
  const sn = normalizeNutrition(selfNutData);
  const base = clientNutritionCoach;
  const merged = normalizeNutrition(base);
  for (let i = 0; i < 7; i++) {
    if (nutritionDayCount(base.week[i]) === 0 && nutritionDayCount(sn.week[i]) > 0) merged.week[i] = sn.week[i];
  }
  if (!(base.targets.kcal || base.targets.protein)) merged.targets = sn.targets;
  if (!base.supplements.length) merged.supplements = sn.supplements;
  clientNutrition = merged;
}

function resetSelfMode() {
  selfMode = false;
  document.body.classList.remove('self-build');
  const bb = document.getElementById('back-btn');
  if (bb) { bb.setAttribute('data-t', 'back_clients'); bb.textContent = t('back_clients'); }
}

async function saveBuiltWorkout(start) {
  const target = bw.target;
  if (target < 0 || !bw.plan || !bw.plan.main.length) return;
  const day = bwDayFromPlan(bw.plan);
  const sw = normalizeWeek(selfWeekData);
  sw[target] = day;
  const msg = document.getElementById('bw-msg');
  if (!previewMode) {
    if (msg) msg.textContent = t('saving');
    try {
      await setDoc(doc(db, 'checkins', clientEmail), { selfWeek: sw }, { merge: true });
    } catch (error) {
      if (msg) msg.textContent = t('problem') + ((error && error.message) || '');
      return;
    }
  }
  selfWeekData = JSON.parse(JSON.stringify(sw));
  applySelfProgram();
  clientDay = target;
  clientSession = 0;
  showScreen(clientScreen);
  setClientMode('training');
  showClientDays();
  showClientDay();
  if (start) openFocus(0);
  else {
    const cm = document.getElementById('client-message');
    if (cm) setStatusMessage(cm, fill('bw_saved', { day: days()[target] }), 'success');
  }
}

async function openSelfBuilder(mode) {
  if (!clientEmail) return;
  selfMode = true;
  document.body.classList.add('self-build');
  currentClient = clientEmail;
  currentClientName = clientName || '';
  currentClientSport = clientSport || '';
  coachTitle.textContent = t('self_title');
  const bb = document.getElementById('back-btn');
  if (bb) { bb.setAttribute('data-t', 'back_generic'); bb.textContent = '‹ ' + t('back_generic'); }
  coachWeek = normalizeWeek(selfWeekData);
  coachNutrition = normalizeNutrition(selfNutData);
  coachRehab = emptyRehab();
  leaveClientFile();
  showScreen(coachScreen);
  tabTraining.classList.remove('hidden');
  tabNutrition.classList.remove('hidden');
  setCoachMode(mode === 'nutrition' ? 'nutrition' : 'training');
  coachDay = todayIndex;
  coachSession = 0;
  nutDay = todayIndex;
  fillSectionPicker();
  fillBodyParts();
  fillTemplatePicker();
  fillSportSelect(coachSport, true);
  fillCoachMuscleSelect();
  coachSport.value = currentClientSport;
  fillSportTemplatePicker();
  showCoachDay();
  showNutrition();
  coachMessage.textContent = t('own_note');
}

async function persistSelf(showMsg) {
  saveCurrentDay();
  if (coachMode === 'nutrition') readTargets();
  const payload = { selfWeek: coachWeek, selfNutrition: coachNutrition };
  if (docTooBig(payload, coachMessage)) return false;
  if (showMsg) coachMessage.textContent = t('saving');
  try {
    await setDoc(doc(db, 'checkins', clientEmail), payload, { merge: true });
    selfWeekData = JSON.parse(JSON.stringify(coachWeek));
    selfNutData = JSON.parse(JSON.stringify(coachNutrition));
    applySelfProgram();
    if (showMsg) setStatusMessage(coachMessage, t('saved'), 'success');
    return true;
  } catch (error) {
    coachMessage.textContent = problemText(error);
    return false;
  }
}

async function exitSelfBuilder() {
  const mode = coachMode === 'nutrition' ? 'nutrition' : 'training';
  await persistSelf(false);
  resetSelfMode();
  currentClient = '';
  showScreen(clientScreen);
  renderAppbar();
  showClientDay();
  showClientNutrition();
  setClientMode(mode);
}

/* ============================================================
   وضع التمرين الحالي — تمرين واحد على الشاشة كلها
   شاشة الموبايل صغيرة، فبدل ما التمارين تتزحم فوق بعض العميل
   بيشتغل على واحد بس: صورة كبيرة، سبحة كبيرة، وزرار التالي
   ============================================================ */

const focusMode = document.getElementById('focus-mode');
let focusList = [];
let focusIndex = 0;

function renderFocus() {
  const entry = focusEntry();
  if (!entry) return;
  const exercise = entry.exercise;
  const total = focusList.length;
  const tint = sectionTint(entry.section);
  focusMode.style.setProperty('--sec', tint[0]);

  document.getElementById('focus-count').textContent =
    fill('focus_of', { a: focusIndex + 1, b: total });

  const steps = document.getElementById('focus-steps');
  steps.innerHTML = '';
  focusList.forEach(function (row, index) {
    const sets = exerciseSetCount(row.exercise) || 1;
    const seg = document.createElement('span');
    seg.className = 'focus-step';
    if (setsDoneFor(setsDoneToday, row.key, sets) >= sets) seg.classList.add('on');
    if (index === focusIndex) seg.classList.add('cur');
    steps.appendChild(seg);
  });

  if (focusSwapKey !== entry.key) { focusSwapOpen = false; focusSwapKey = entry.key; }
  const shown = focusShownExercise(entry);
  const media = document.getElementById('focus-media');
  media.innerHTML = '';
  const src = thumbSrc(shown);
  if (src) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.addEventListener('error', function () {
      img.remove();
      media.appendChild(exerciseFallbackArt(entry.section));
    });
    media.appendChild(img);
  } else {
    media.appendChild(exerciseFallbackArt(entry.section));
  }
  /* الضغط على الصورة يفتح شرح التمرين: الأداء والعضلات وميكانيكا الحركة */
  const hint = document.createElement('span');
  hint.className = 'fm-hint';
  hint.textContent = lang === 'en' ? 'How to do it · muscles' : 'الشرح والعضلات';
  media.appendChild(hint);
  media.setAttribute('role', 'button');
  media.setAttribute('tabindex', '0');
  media.setAttribute('aria-label', lang === 'en' ? 'Exercise explanation' : 'شرح التمرين');
  media.onclick = function () { openFocusInfo(shown); };
  media.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFocusInfo(shown); } };

  document.getElementById('focus-name').textContent = exerciseDisplayName(shown);
  renderFocusSwap(entry);

  const chips = document.getElementById('focus-chips');
  chips.innerHTML = '';
  const main = document.createElement('span');
  main.className = 'exc-chip primary';
  main.textContent = localiseReps(setsSummaryText(exercise));
  chips.appendChild(main);
  [exercise.rest, exercise.load, exercise.rpe ? ('RPE ' + exercise.rpe) : '', exercise.tempo].forEach(function (text) {
    if (!text) return;
    const chip = document.createElement('span');
    chip.className = 'exc-chip';
    chip.textContent = localiseReps(text);
    chips.appendChild(chip);
  });

  const totalSets = exerciseSetCount(exercise) || 1;
  const beads = document.getElementById('focus-beads');
  const note = document.getElementById('focus-beads-note');
  const doneCount = setsDoneFor(setsDoneToday, entry.key, totalSets);

  renderBeads(beads, totalSets, doneCount, function (next) {
    if (next > doneCount && next < totalSets) startRestTimer(exercise, totalSets - next);
    else if (next >= totalSets && doneCount < totalSets) { stopRestTimer(); sayCue(t('rest_cue_ex_done'), false); }
    setsDoneToday[entry.key] = next;
    syncFocusToList(entry.key, next >= totalSets);
    fxOnSet(next, doneCount, totalSets, exercise);
    renderFocus();
    updateProgress();
    saveProgress();
  }, true);

  const left = totalSets - doneCount;
  note.textContent = left > 0 ? fill('focus_sets_left', { n: left }) : t('focus_sets_done');
  note.classList.toggle('all-done', left === 0);

  const prev = document.getElementById('focus-prev');
  const next = document.getElementById('focus-next');
  prev.disabled = focusIndex === 0;
  next.textContent = (focusIndex === total - 1) ? t('focus_finish') : t('focus_next');
  next.classList.toggle('ready', left === 0);

  const dayDone = focusList.every(function (row) {
    const n = exerciseSetCount(row.exercise) || 1;
    return setsDoneFor(setsDoneToday, row.key, n) >= n;
  });
  try { renderFocusAfter(dayDone); } catch (e) { /* الاقتراح إضافة — مايوقفش التمرين */ }

  renderFocusLogBox();
  fxAfterRender(entry, totalSets, doneCount);
}

function openFocus(startIndex) {
  const whole = clientWeek[clientDay];
  if (!whole || whole.rest) return;
  sessionClockStart();
  focusList = buildFocusList(clientView(), clientPrefix());
  if (!focusList.length) return;
  focusIndex = Math.max(0, Math.min(focusList.length - 1, startIndex || 0));
  document.getElementById('focus-log-box').classList.add('hidden');
  document.getElementById('focus-log-label').textContent = t('log_actual_btn');
  fxHideMini();
  focusMode.classList.remove('hidden');
  document.body.classList.add('focus-open');
  renderFocus();
}

function saveFocusSession() {
  if (!clientEmail || previewMode || !focusList || !focusList.length) return;
  const rows = [];
  focusList.forEach(function (row) {
    const total = exerciseSetCount(row.exercise) || 1;
    const done = setsDoneFor(setsDoneToday, row.key, total);
    if (done <= 0) return;
    const actual = (actualSetsToday[row.key] && actualSetsToday[row.key].length)
      ? actualSetsToday[row.key] : defaultActualSets(row.exercise);
    rows.push({ lib: row.exercise.libId || '', key: row.key, name: row.exercise.name || '', sets: actual.slice(0, done) });
  });
  if (!rows.length) return;
  const view = clientView() || {};
  /* قفل وضع التمرين وفتحه تاني = نفس الحصة، مش حصة جديدة بنفس المجموعات */
  const prior = clientSessions.filter(function (s) { return s && s.date === todayStamp && s.day === sessionDay && s.session === clientSession; })[0];
  const startedAt = sessionClockAt || Date.now();
  const entry = makeSession({
    id: prior && prior.id,
    durationSec: (prior ? Number(prior.dur) || 0 : 0) + Math.max(0, Math.round((Date.now() - startedAt) / 1000)),
    pain: prior && prior.pain,
    note: prior && prior.note,
    date: todayStamp,
    day: sessionDay,
    session: clientSession,
    title: view.title || '',
    startedAt: prior && prior.start ? Date.parse(prior.start) : startedAt,
    endedAt: Date.now(),
    setsByExercise: rows,
    src: 'app'
  });
  clientSessions = appendSession(clientSessions, entry);
  sessionClockClear();
  setDoc(doc(db, 'progress', clientEmail), { sessions: clientSessions }, { merge: true }).catch(function () { /* مش مشكلة */ });
  return entry;
}

/* features/client-home.js */
runClientHome3();

document.getElementById('focus-prev').addEventListener('click', function () {
  if (focusIndex > 0) { focusIndex -= 1; renderFocus(); }
});

document.getElementById('focus-next').addEventListener('click', function () {
  if (focusIndex < focusList.length - 1) { focusIndex += 1; renderFocus(); }
  else closeFocus();
});

/* features/client-home.js */
runClientHome4();
let fxRestoreTried = false;
function fxRestoreMini() {
  if (fxRestoreTried || fx.mini) return;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(MINI_KEY)); } catch (e) {}
  if (!saved || !saved.mini) { fxRestoreTried = true; return; }
  if (!clientEmail || saved.email !== clientEmail) { fxRestoreTried = true; return; }
  const whole = clientWeek[clientDay];
  if (!whole || whole.rest) return;                 /* البيانات لسه مجتش */
  if (saved.day !== clientDay || saved.session !== clientSession) { fxRestoreTried = true; fxMiniForget(); return; }
  const list = buildFocusList(clientView(), clientPrefix());
  if (!list.length) return;
  fxRestoreTried = true;
  const idx = list.findIndex(function (item) { return item.key === saved.key; });
  if (idx < 0) { fxMiniForget(); return; }
  focusList = list;
  focusIndex = idx;
  fx.mini = true;
  fxPaintMini();
  const mini = document.getElementById('focus-mini');
  if (!mini) return;
  mini.classList.remove('hidden');
  fxMiniSave();
  fxMiniSync();
  mountMiniCircle(mini);
}

/* features/workout-tools.js */
runWorkoutTools1();


/* ---------- الساعة / سوار النبض (Web Bluetooth) ---------- */
let clientWatchToday = null;

/* بيحفظ ملخص الجلسة في مستند التقدم بتاع العميل نفسه */
function fxWatchFinish(showMsg) {
  if (!fw.n) { if (showMsg) document.getElementById('fw-note').textContent = t('fw_nodata'); fwReset(); fwPaint(); return; }
  /* ملخص هذا الاتصال، ثم يُضاف إلى ما حُفظ اليوم قبله */
  const last = fwSummary();
  const summary = Object.assign({ date: today }, fwDay());
  if (clientEmail && !previewMode) {
    clientWatchToday = summary;
    setDoc(doc(db, 'progress', clientEmail), { watchToday: summary }, { merge: true }).catch(function () {});
  }
  if (showMsg) fxToast(fill('fw_saved', { a: last.avgHr, k: last.kcal }));
  fwReset();
  fwPaint();
}

/* features/workout-tools.js */
runWorkoutTools2();

/* مؤقت الراحة في features/rest-timer.js */
initRestTimer({ t, fill, getLang: function () { return lang; } });

/* شرح التمرين من وضع التمرين */
let focusInfoBusy = false;
async function openFocusInfo(exercise) {
  if (focusInfoBusy) return;
  focusInfoBusy = true;
  try {
    await ensureExtraLibrary();
    let found = libEntryForExercise(exercise);
    if (!found) { await loadUnifiedLibrary(); found = libEntryForExercise(exercise); }
    if (found) await openExerciseSheet(found, { view: true });
    else fxToast(lang === 'en' ? 'No explanation for this exercise yet' : 'لا يوجد شرح لهذا التمرين بعد');
  } finally {
    focusInfoBusy = false;
  }
}

/* ---------- بديل التمرين حسب الأداة المتاحة ---------- */

let focusSwapOpen = false;
let focusSwapKey = '';
let focusSwapEquip = '';

function renderFocusSwap(entry) {
  const box = document.getElementById('focus-swap');
  if (!box) return;
  box.innerHTML = '';
  const base = libEntryForExercise(entry.exercise);
  const chosenId = swapsToday()[entry.key] || '';
  const chosen = chosenId ? libraryEntryById(chosenId) : null;

  if (chosen) {
    const note = document.createElement('p');
    note.className = 'fs-note';
    note.textContent = fill('swap_using', { name: exerciseDisplayName(entry.exercise) });
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'fs-link';
    back.textContent = t('swap_back');
    back.addEventListener('click', function () { setSwapToday(entry.key, ''); focusSwapOpen = false; renderFocus(); });
    box.append(note, back);
    return;
  }
  if (!base || !(base.primaryMuscles || []).length) return;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'fs-link';
  toggle.textContent = focusSwapOpen ? t('swap_close') : t('swap_btn');
  toggle.addEventListener('click', function () {
    focusSwapOpen = !focusSwapOpen;
    focusSwapEquip = '';
    if (focusSwapOpen) ensureExtraLibrary().then(function () { if (focusSwapOpen) renderFocusSwap(focusEntry()); });
    renderFocusSwap(entry);
  });
  box.appendChild(toggle);
  if (!focusSwapOpen) return;

  const all = swapCandidates(base);
  if (!all.length) {
    const none = document.createElement('p');
    none.className = 'fs-note';
    none.textContent = t('swap_none');
    box.appendChild(none);
    return;
  }
  const hint = document.createElement('p');
  hint.className = 'fs-note';
  hint.textContent = t('swap_hint');
  box.appendChild(hint);

  const equips = [];
  all.forEach(function (ex) { if (ex.equipment && equips.indexOf(ex.equipment) === -1) equips.push(ex.equipment); });
  const chips = document.createElement('div');
  chips.className = 'fs-chips';
  [''].concat(equips.slice(0, 10)).forEach(function (key) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'fs-chip' + (focusSwapEquip === key ? ' on' : '');
    chip.textContent = key ? equipName(key) : t('swap_any_equip');
    chip.addEventListener('click', function () { focusSwapEquip = key; renderFocusSwap(entry); });
    chips.appendChild(chip);
  });
  box.appendChild(chips);

  const list = document.createElement('div');
  list.className = 'fs-list';
  all.filter(function (ex) { return !focusSwapEquip || ex.equipment === focusSwapEquip; }).slice(0, 8).forEach(function (ex) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'fs-item';
    const name = document.createElement('strong');
    name.textContent = exerciseLibName(ex);
    const sub = document.createElement('span');
    sub.textContent = equipName(ex.equipment);
    item.append(name, sub);
    item.addEventListener('click', function () {
      setSwapToday(entry.key, ex.id);
      focusSwapOpen = false;
      renderFocus();
    });
    list.appendChild(item);
  });
  box.appendChild(list);
}

/* features/workout-tools.js */
runWorkoutTools3();

/*
 * زرار "تمرّن على هذا اليوم": بيظهر على أي يوم مش هو الجلسة الحالية
 * وفيه تمارين. الدوس عليه بيخلّي اليوم ده هو تمرين النهاردة.
 * ولو كان بدأ جلسة تانية وخلّص فيها حاجة، بنقوله إن اللي عمله
 * هيتلغي — مش بنلغيه من ورا ضهره
 */
function renderPickSessionBtn(day, isActive) {
  const btn = document.getElementById('pick-session-btn');
  if (!btn) return;

  const empty = !!day.rest || dayCount(day) === 0;
  btn.classList.toggle('hidden', isActive || empty);
  if (isActive || empty) return;

  const started = doneToday.length > 0
    || Object.keys(setsDoneToday || {}).some(function (k) { return setsDoneToday[k] > 0; });

  btn.textContent = t('pick_session_btn');
  btn.classList.toggle('warn', started);

  btn.onclick = function () {
    if (started && !btn.classList.contains('confirming')) {
      btn.classList.add('confirming');
      btn.textContent = fill('pick_session_confirm', { day: days()[sessionDay] });
      return;
    }
    sessionDay = clientDay;
    doneToday = [];
    setsDoneToday = {};
    actualSetsToday = {};
    progressHistory = progressHistory.filter(function (d) { return d !== todayStamp; });
    btn.classList.remove('confirming');
    saveProgress();
    showClientDay();
    renderWeekStreak();
    updateProgress();
  };
}

function showClientDay() {
  const wholeDay = clientWeek[clientDay];
  /*
   * isToday بقت معناها "هذا التمرين الذي يؤديه اليوم" مش
   * "هذا يوم اليوم في التقويم" — عشان يقدر يعمل أي يوم في أي يوم
   */
  const isToday = clientDay === sessionDay;
  if (clientSession < 0) clientSession = firstOpenSession(wholeDay, isToday);
  /* من هنا ورايح "day" = الحصة المعروضة بس (لو اليوم فيه حصة واحدة يبقى اليوم كله) */
  const day = Object.assign({}, clientView(), { rest: !!wholeDay.rest });
  const keyPrefix = clientPrefix();
  const multi = hasManySessions(wholeDay) && !wholeDay.rest;
  renderClientSessionTabs(wholeDay, isToday);

  const sessionTitle = multi
    ? sessionLabel(day, clientSession) + (day.time ? ' · ' + prettyTime(day.time) : '')
    : (tr(day.title) || (clientDay === todayIndex ? t('today_workout') : days()[clientDay]));
  dayName.textContent = sessionTitle.replace(/تقسييم(?=\s+علوي)/g, 'تقسيم');
  clientSections.innerHTML = '';

  let tplLine = document.getElementById('client-tpl-line');
  if (!tplLine) {
    tplLine = document.createElement('p');
    tplLine.id = 'client-tpl-line';
    tplLine.className = 'hint-text';
    dayName.insertAdjacentElement('afterend', tplLine);
  }
  if (day.tpl && day.tpl.id) {
    const en = lang === 'en';
    const nm = en ? (day.tpl.en || day.tpl.ar) : (day.tpl.ar || day.tpl.en);
    const og = day.tpl.origin === 'intl' ? (en ? 'International program' : 'برنامج عالمي') : (day.tpl.origin === 'coach' ? (en ? 'Your coach\'s program' : 'برنامج المدرب') : (en ? 'ADAM program' : 'برنامج ADAM'));
    tplLine.textContent = (en ? 'Based on: ' : 'مبني على: ') + nm + ' · ' + og;
    tplLine.classList.remove('hidden');
  } else {
    tplLine.textContent = '';
    tplLine.classList.add('hidden');
  }

  const badge = document.getElementById('sess-badge');
  if (badge) {
    if (clientDay === todayIndex) badge.textContent = t('sess_badge_today');
    else if (isToday) badge.textContent = fill('sess_badge_moved', { day: days()[clientDay] });
    else badge.textContent = days()[clientDay];
    badge.classList.toggle('muted', !isToday);
  }
  const sessCard = document.getElementById('sess-card');
  if (sessCard) sessCard.classList.toggle('is-rest', !!day.rest);
  renderSessStats(day);

  const startBtn = document.getElementById('start-session-btn');
  if (startBtn) startBtn.classList.toggle('hidden', !isToday || !!day.rest || dayCount(day) === 0);
  const startLbl = startBtn && startBtn.querySelector('span');
  if (startLbl) { const begun = Object.keys(setsDoneToday || {}).some(function (k) { return Number(setsDoneToday[k]) > 0; }); startLbl.dataset.t = begun ? 'resume_session_btn' : 'start_session_btn'; startLbl.textContent = t(startLbl.dataset.t); }
  const quickMinBtn = document.getElementById('fx-quick-min');
  if (quickMinBtn) quickMinBtn.classList.toggle('hidden', !isToday || !!day.rest || dayCount(day) === 0 || fx.mini);

  const total = dayCount(day);
  renderPickSessionBtn(wholeDay, isToday);
  finishButton.textContent = t('finish_workout');
  fxRestoreMini();
  finishButton.classList.toggle('hidden', !isToday || day.rest || total === 0);
  resetButton.classList.toggle('hidden', !isToday || day.rest || total === 0);

  if (day.rest) {
    clientSections.appendChild(clientStateCard('rest', t('rest_title'), t('rest_msg'), 'rest'));
  } else if (total === 0) {
    clientSections.appendChild(clientStateCard('empty', t('no_plan_title'), t('no_plan'), 'barbell'));
    appendOwnWorkout(clientSections);
  } else {
    let order = 0;
    SECTION_KEYS.forEach(function (key) {
      const list = day.sections[key];
      if (!list.length) return;

      const tint = sectionTint(key);
      const block = document.createElement('div');
      block.className = 'section-block sec-' + key;
      block.style.setProperty('--sec', tint[0]);

      const head = document.createElement('div');
      head.className = 'section-head';
      { const sp = adamImgEl('sec', key, 'sec-photo'); if (sp) head.appendChild(sp); }

      const title = document.createElement('div');
      title.className = 'section-name';
      setIconLabel(title, sectionIconSvg(key), sectionName(key));
      head.appendChild(title);

      const count = document.createElement('div');
      count.className = 'section-count';
      count.textContent = fill('count_ex', { n: list.length });
      head.appendChild(count);

      block.appendChild(head);

      const ul = document.createElement('ul');
      list.forEach(function (exercise, index) {
        const exKey = keyPrefix + key + ':' + index;
        order += 1;
        const item = document.createElement('li');
        item.className = 'exc-card';
        item.style.setProperty('--sec', tint[0]);
        item.dataset.key = exKey;
        item.dataset.eq = (exercise.eq || []).join(',');
        item.appendChild(clientExerciseCard(exercise, key, order, true));

        if (isToday && doneToday.indexOf(exKey) !== -1) {
          item.classList.add('done');
        }

        if (isToday) {
          /* السبحة: خرزة لكل مجموعة — الدوس عليها بيقفل المجموعة */
          const totalSets = exerciseSetCount(exercise) || 1;
          const beadsBox = document.createElement('div');
          beadsBox.className = 'beads workout-set-beads';
          const hint = document.createElement('div');
          hint.className = 'workout-set-hint';
          hint.textContent = lang === 'ar' ? 'المجموعات: اضغط على رقم المجموعة بعد أن تنهيها' : 'Sets: tap a number after completing that set';
          item.append(hint, beadsBox);

          function paintBeads() {
            const n = setsDoneFor(setsDoneToday, exKey, totalSets);
            renderBeads(beadsBox, totalSets, n, function (next) {
              setsDoneToday[exKey] = next;
              item.classList.toggle('done', next >= totalSets);
              paintBeads();
              updateProgress();
              saveProgress();
              finishButton.textContent = t('finish_workout');
            }, false);
            item.classList.toggle('done', n >= totalSets);
            syncCardCheck(item);
          }
          paintBeads();
          item.paintBeads = paintBeads;

          /* الدوس على الكارت نفسه = خلّص التمرين كله أو ارجعه من الأول */
          item.addEventListener('click', function () {
            const willBeDone = !item.classList.contains('done');
            setsDoneToday[exKey] = willBeDone ? totalSets : 0;
            item.classList.toggle('done', willBeDone);
            paintBeads();
            updateProgress();
            saveProgress();
            finishButton.textContent = t('finish_workout');
          });

          const logBtn = document.createElement('button');
          logBtn.type = 'button';
          logBtn.className = 'log-actual-btn';
          const logBtnIcon = document.createElement('span');
          logBtnIcon.className = 'inline-icon';
          logBtnIcon.innerHTML = piTag('log-entry');
          const logBtnLabel = document.createElement('span');
          logBtnLabel.textContent = t('log_actual_btn');
          logBtn.appendChild(logBtnIcon);
          logBtn.appendChild(logBtnLabel);
          const actualSummary = document.createElement('div');
          actualSummary.className = 'actual-summary';
          const actualBox = document.createElement('div');
          actualBox.className = 'per-set-box hidden';

          function refreshActualSummary() {
            const saved = actualSetsToday[exKey];
            actualSummary.textContent = (saved && saved.length) ? (t('actual_label') + ': ' + actualSummaryText(saved)) : '';
          }

          function renderActualBox() {
            actualBox.innerHTML = '';
            const rows = (actualSetsToday[exKey] && actualSetsToday[exKey].length)
              ? actualSetsToday[exKey] : defaultActualSets(exercise, true);
            const lastLine = lastLiftLine(exercise);
            if (lastLine) actualBox.appendChild(lastLine);
            rows.forEach(function (set, setIndex) {
              const row = document.createElement('div');
              row.className = 'per-set-row';

              const label = document.createElement('span');
              label.className = 'per-set-label';
              label.textContent = (setIndex + 1);
              row.appendChild(label);

              const weightInput = document.createElement('input');
              weightInput.type = 'text';
              weightInput.placeholder = t('per_set_weight');
              weightInput.value = set.weight || '';
              row.appendChild(weightInput);

              const repsInput = document.createElement('input');
              repsInput.type = 'text';
              repsInput.placeholder = t('ex_reps');
              repsInput.value = set.reps || '';
              row.appendChild(repsInput);

              function commit() {
                if (!actualSetsToday[exKey]) actualSetsToday[exKey] = rows.map(function (r) { return { weight: r.weight || '', reps: r.reps || '' }; });
                actualSetsToday[exKey][setIndex] = { weight: weightInput.value.trim(), reps: repsInput.value.trim() };
                saveActualSets();
                rememberLift(exercise, actualSetsToday[exKey]);
                refreshActualSummary();
                updateProgress();
              }
              weightInput.addEventListener('change', commit);
              repsInput.addEventListener('change', commit);
              weightInput.addEventListener('click', function (event) { event.stopPropagation(); });
              repsInput.addEventListener('click', function (event) { event.stopPropagation(); });

              actualBox.appendChild(row);
            });
          }

          logBtn.addEventListener('click', function (event) {
            event.stopPropagation();
            if (actualBox.classList.contains('hidden')) {
              renderActualBox();
              actualBox.classList.remove('hidden');
              logBtnLabel.textContent = t('hide_actual_btn');
            } else {
              actualBox.classList.add('hidden');
              logBtnLabel.textContent = t('log_actual_btn');
            }
          });

          actualBox.addEventListener('click', function (event) { event.stopPropagation(); });
          actualSummary.addEventListener('click', function (event) { event.stopPropagation(); });

          refreshActualSummary();
          item.appendChild(logBtn);
          item.appendChild(actualSummary);
          item.appendChild(actualBox);
        }

        ul.appendChild(item);
      });

      block.appendChild(ul);
      clientSections.appendChild(block);
    });
  }

  showClientDays();
  updateProgress();
}

/* features/rehab-nutrition.js */
runRehabNutrition1();
const targetMeal = document.getElementById('target-meal');

/* features/rehab-nutrition.js */
runRehabNutrition2();

function showNutritionDays() {
  renderDial('nut-ring', 'nut-dc-day', 'nut-dc-sub', coachNutrition.week, nutDay, function (index) {
    nutDay = index;
    showNutrition();
  }, nutritionDescribe);
}

/* ---------- مكتبة الأغذية ---------- */

const foodSearch = document.getElementById('food-search');
const foodChips = document.getElementById('food-chips');
const foodList = document.getElementById('food-list');
const foodMessage = document.getElementById('food-message');
const cfName = document.getElementById('cf-name');
const cfCat = document.getElementById('cf-cat');

let myFoods = [];
let activeFoodCat = '';

/* features/rehab-nutrition.js */
runRehabNutrition3();

/* features/client-nutrition.js */
runClientNutrition1();

async function loadMyFoods() {
  foodMessage.classList.remove('is-count'); foodMessage.textContent = t('loading');
  try {
    const snapshot = await getDocs(collection(db, 'myFoods'));
    myFoods = snapshot.docs.map(function (item) {
      const data = item.data();
      data.id = item.id;
      data.custom = true;
      return data;
    });
    foodMessage.classList.remove('is-count'); foodMessage.textContent = '';
  } catch (error) {
    foodMessage.classList.remove('is-count'); foodMessage.textContent = problemText(error);
  }
  renderFoodChips();
  renderFoodList();
  ensureLibraryImagesLoaded().then(function () {
    if (typeof foodScreen !== 'undefined' && foodScreen && !foodScreen.classList.contains('hidden')) renderFoodList();
  });
}

function renderFoodChips() {
  foodChips.innerHTML = '';
  const keys = [''].concat(Object.keys(FOOD_CATEGORIES));

  keys.forEach(function (key) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip' + (key === activeFoodCat ? ' active' : '');
    chip.textContent = key === '' ? t('all_foods') : foodCategoryName(key);
    chip.addEventListener('click', function () {
      activeFoodCat = key;
      resetFoodPage();
      renderFoodChips();
      renderFoodList();
    });
    foodChips.appendChild(chip);
  });
}

/* ---------- شاشة العميل — التغذية ---------- */

const cnutTotals = document.getElementById('cnut-totals');
const cnutMeals = document.getElementById('cnut-meals');
const cnutFuel = document.getElementById('cnut-fuel');

/* features/client-nutrition.js */
runClientNutrition2();

/* ============================================================
   حلقة التسجيل — العميل يسجّل اللي أكله فعلًا مش يتفرّج بس
   من غير الحلقة دي المدرب مش عارف العميل التزم ولا لأ، وعدّاد
   السعرات بيقول "الخطة" مش "الواقع"
   ============================================================ */

/* foodlog/{email} = { days: { 'YYYY-MM-DD': { eaten:[], extra:[], water:0 } } } */
let clientFoodLog = {};
const WATER_GOAL_DEFAULT = 8;

async function loadFoodLog(email) {
  try {
    const snap = await getDoc(doc(db, 'foodlog', email));
    clientFoodLog = (snap.exists() && snap.data().days) ? snap.data().days : {};
  } catch (error) {
    clientFoodLog = {};
  }
}

/* features/client-nutrition.js */
runClientNutrition3();

window.__adamScan = {
  self: scanSelfEmail,
  isCoach: function () { return !!currentProviderEmail; },
  signedIn: scanSignedIn,
  target: scanTargetInfo,
  signIn: function () { try { showScreen(loginScreen); } catch (e) { /* تجاهل */ } },
  lang: function () { return lang; },
  mealName: function (key) { return mealName(key); },
  guessMeal: scanGuessMeal,
  pickerMeal: function () { return (foodPicker && !foodPicker.classList.contains('hidden')) ? pickerMeal : ''; },
  closePicker: function () { closeFoodPicker(); },
  /* item: { name, grams, c100, p100, cb100, f100, meal, barcode, src } */
  addFood: async function (item) {
    const email = scanSelfEmail();
    if (!email || !item) return 'no-client';
    /* نقرأ السجل من جديد قبل الإضافة حتى لا نكتب فوق تسجيل اليوم */
    await loadFoodLog(email);
    const row = {
      name: String(item.name || '').slice(0, 120),
      foodId: '',
      grams: Math.max(1, Math.round((Number(item.grams) || 100) * 10) / 10),
      c100: Number(item.c100) || 0,
      p100: Number(item.p100) || 0,
      cb100: Number(item.cb100) || 0,
      f100: Number(item.f100) || 0,
      meal: MEAL_KEYS.indexOf(item.meal) >= 0 ? item.meal : scanGuessMeal()
    };
    if (item.barcode) row.barcode = String(item.barcode).slice(0, 40);
    if (item.src) row.src = String(item.src).slice(0, 20);
    logDay(loggingDayStamp()).extra.push(row);
    saveFoodLog();
    try { showClientNutrition(); } catch (e) { /* الشاشة لم تُرسم بعد */ }
    return 'ok';
  },
  /* أصناف المدرب في myFoods التي لها باركود */
  findBarcode: async function (code) {
    try {
      const snap = await getDocs(query(collection(db, 'myFoods'), where('barcode', '==', String(code))));
      if (snap.empty) return null;
      const d = snap.docs[0].data();
      return { id: snap.docs[0].id, name: d[lang] || d.ar || d.en || '', c: Number(d.c) || 0, p: Number(d.p) || 0, cb: Number(d.cb) || 0, f: Number(d.f) || 0, serving: Number(d.serving) || 0 };
    } catch (e) { return null; }
  },
  saveBarcodeFood: async function (code, food) {
    if (!currentProviderEmail) return false;
    const id = 'food_bc_' + String(code).replace(/[^0-9A-Za-z]/g, '').slice(0, 40);
    await setDoc(doc(db, 'myFoods', id), {
      createdBy: authEmailLower(),
      ar: String(food.name || '').slice(0, 120),
      en: String(food.name || '').slice(0, 120),
      cat: food.cat || 'protein',
      c: Number(food.c) || 0,
      p: Number(food.p) || 0,
      cb: Number(food.cb) || 0,
      f: Number(food.f) || 0,
      serving: Number(food.serving) || 0,
      barcode: String(code)
    });
    return true;
  },
  /* منتج من متجر الشركات أو متجر ADAM */
  getProduct: async function (id) {
    const tries = [['companyProducts', true], ['storeProducts', false]];
    for (let i = 0; i < tries.length; i++) {
      try {
        const snap = await getDoc(doc(db, tries[i][0], String(id)));
        if (snap.exists()) {
          const d = snap.data();
          if (d.active === false) continue;
          return Object.assign({ id: snap.id, fromCompany: tries[i][1] }, d);
        }
      } catch (e) { /* نجرب التالي */ }
    }
    return null;
  },
  exercise: async function (libId) {
    await ensureExtraLibrary();
    const entry = libraryEntryById(libId);
    return entry ? { id: entry.id, name: exerciseLibName(entry) } : null;
  },
  exerciseList: async function () {
    await ensureExtraLibrary();
    return (libraryData || EXERCISE_LIBRARY).map(function (ex) { return { id: ex.id, name: exerciseLibName(ex) }; });
  },
  openExercise: async function (libId) {
    await ensureExtraLibrary();
    const entry = libraryEntryById(libId);
    if (!entry) return false;
    openExerciseSheet(entry);
    return true;
  },
  /* لو التمرين في برنامج اليوم نفتحه في وضع التركيز مباشرة */
  focusFor: function (libId) {
    if (!scanSelfEmail()) return false;
    const whole = clientWeek[sessionDay];
    if (!whole || whole.rest) return false;
    const sessions = daySessions(whole);
    for (let s = 0; s < sessions.length; s++) {
      const list = buildFocusList(sessions[s], sessionKeyPrefix(s));
      for (let i = 0; i < list.length; i++) {
        if (list[i].exercise && String(list[i].exercise.libId || '') === String(libId)) {
          clientDay = sessionDay;
          clientSession = s;
          showScreen(clientScreen);
          showClientDay();
          openFocus(i);
          return true;
        }
      }
    }
    return false;
  },
  /* تسجيل مجموعة سريعة على جهاز خارج البرنامج */
  logSet: function (libId, weight, reps) {
    const t = scanTargetInfo();
    if (!t) return false;
    const ex = { libId: String(libId) };
    if (!t.self) return scanLogSetFor(t.email, ex, weight, reps);
    const k = liftKey(ex);
    const prev = (liftLast[k] && liftLast[k].date === todayStamp && Array.isArray(liftLast[k].sets)) ? liftLast[k].sets : [];
    rememberLift(ex, prev.concat([{ weight: String(weight || ''), reps: String(reps || '') }]));
    return true;
  },
  setsToday: function (libId) {
    const v = liftLast['id_' + String(libId)];
    return (v && v.date === todayStamp && Array.isArray(v.sets)) ? v.sets.length : 0;
  }
};

/* features/meals-activity.js */
runMealsActivity1();

function showClientNutrition() {
  showClientSupplements();
  /* دايرة الأيام فاضية لو مفيش برنامج، فبنخفيها بدل ما تبان دايرة فاضية فوق */
  const cnutRingEl = document.getElementById('cnut-ring');
  const cnutDialWrap = cnutRingEl ? cnutRingEl.closest('.dial-wrap') : null;
  if (cnutDialWrap) cnutDialWrap.classList.toggle('hidden', !nutritionHasContent(clientNutrition));

  if (!nutritionHasContent(clientNutrition)) {
    cnutTotals.innerHTML = '';
    if (cnutFuel) cnutFuel.innerHTML = '';
    const waterCard = document.getElementById('cnut-water');
    if (waterCard) waterCard.classList.add('hidden');
    cnutMeals.innerHTML = '';
    cnutMeals.appendChild(clientStateCard('empty', t('no_nutrition_title'), t('no_nutrition'), 'plate'));
    appendOwnBuilder(cnutMeals, 'nutrition');
    return;
  }

  const day = clientNutrition.week[cNutDay];
  const plannedTotals = dayTotals(day);
  const shown = isLoggingDay() ? eatenTotals(day) : plannedTotals;

  renderFuelCard(cnutFuel, shown, clientNutrition.targets, isLoggingDay() ? plannedTotals : null);
  renderTotals(cnutTotals, shown, clientNutrition.targets);
  renderWaterCard();
  renderClientMeals(cnutMeals, day);
  cnutMeals.insertBefore(shoppingListButton(), cnutMeals.firstChild);
  if (clientNutrition.program) {
    const from = document.createElement('p');
    from.className = 'hint-text np-from';
    const pn = (document.documentElement.lang === 'en' ? (clientNutrition.program.en || clientNutrition.program.ar) : (clientNutrition.program.ar || clientNutrition.program.en));
    from.textContent = (document.documentElement.lang === 'en' ? 'Based on program: ' : 'مبني على برنامج: ') + pn + ' · ' + (clientNutrition.program.origin === 'intl' ? (document.documentElement.lang === 'en' ? 'International' : 'عالمي') : (document.documentElement.lang === 'en' ? 'Egyptian' : 'مصري'));
    cnutMeals.insertBefore(from, cnutMeals.firstChild);
  }

  renderDial('cnut-ring', 'cnut-dc-day', 'cnut-dc-sub', clientNutrition.week, cNutDay, function (index) {
    cNutDay = index;
    showClientNutrition();
  }, nutritionDescribe);
}

function renderActivity() {
  renderActivityRings();
  actList.innerHTML = '';

  if (!clientActivity.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('no_activity_yet');
    actList.appendChild(empty);
    return;
  }

  const sorted = clientActivity.slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });

  sorted.forEach(function (entry) {
    const item = document.createElement('li');
    item.className = 'act-entry';

    const head = document.createElement('div');
    head.className = 'act-head';

    const name = document.createElement('div');
    name.className = 'act-sport';
    setSportTag(name, entry.sportId);
    head.appendChild(name);

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.alignItems = 'center';
    right.style.gap = '6px';

    const date = document.createElement('span');
    date.className = 'act-date';
    date.textContent = entry.date;
    right.appendChild(date);

    const remove = document.createElement('button');
    remove.className = 'delete';
    remove.innerHTML = DELETE_ICON_SVG;
    remove.addEventListener('click', async function () {
      if (!confirm(t('confirm_delete_activity'))) return;
      clientActivity = clientActivity.filter(function (e) { return e.id !== entry.id; });
      await saveActivity();
      renderActivity();
    });
    right.appendChild(remove);

    head.appendChild(right);
    item.appendChild(head);

    const sport = sportById(entry.sportId);
    const metric = sport ? SPORT_METRICS[sport.metric] : null;
    if (metric) {
      const tags = document.createElement('div');
      tags.className = 'act-metrics';
      metric.fields.forEach(function (key) {
        const value = entry.values ? entry.values[key] : '';
        if (value === '' || value === undefined || value === null) return;
        const tag = document.createElement('span');
        tag.className = 'ex-tag';
        const unit = metricFieldUnit(key);
        tag.textContent = metricFieldName(key) + ': ' + value + (unit ? ' ' + unit : '');
        tags.appendChild(tag);
      });
      if (tags.children.length) item.appendChild(tags);
    }

    if (entry.notes) {
      const notes = document.createElement('div');
      notes.className = 'act-notes';
      notes.textContent = entry.notes;
      item.appendChild(notes);
    }

    actList.appendChild(item);
  });
}

async function saveActivity() {
  clientActivity = keepNewestEntries(clientActivity, 1500);
  await setDoc(doc(db, 'activity', clientEmail), { entries: clientActivity });
  engRefreshSoon();
}
const clSport = document.getElementById('cl-sport');
const classDetailTitle = document.getElementById('class-detail-title');
const classDetailSub = document.getElementById('class-detail-sub');
const classTodayList = document.getElementById('class-today');
const classWeekList = document.getElementById('class-week');
const classMembersList = document.getElementById('class-members');
const classExercisesList = document.getElementById('class-exercises-list');
const clMemberPick = document.getElementById('cl-member-pick');
const classDetailMessage = document.getElementById('class-detail-message');
const liveDot = document.getElementById('live-dot');
const liveLabel = document.getElementById('live-label');
const liveToggle = document.getElementById('live-toggle');

/* ---------- تحميل وحفظ ---------- */

async function loadClasses() {
  classesMessage.textContent = t('loading');
  try {
    classes = await privateData.loadClasses({ staff: true, email: currentProviderEmail });
    classesMessage.textContent = '';
  } catch (error) {
    classesMessage.textContent = problemText(error);
  }
  renderClasses();
}

/* features/meals-activity.js */
runMealsActivity2();

async function openClassDetail(id) {
  currentClass = classById(id);
  if (!currentClass) return;

  showScreen(classDetailScreen);
  classDetailTitle.textContent = currentClass.name;

  classDetailSub.textContent = currentClass.sport ? sportName(currentClass.sport) : '';
  const detailInfo = document.getElementById('class-detail-info');
  detailInfo.innerHTML = '';
  const detailPhoto = classPhotoEl(currentClass);
  if (detailPhoto) detailInfo.appendChild(detailPhoto);
  detailInfo.appendChild(classInfoBox(currentClass));

  document.getElementById('class-members-box').classList.remove('hidden');
  if (!Array.isArray(currentClass.exercises)) currentClass.exercises = [];
  renderClassExercises(classExercisesList, currentClass, true);

  await loadClientsCache();
  fillMemberPicker();
  await refreshBoards();
  startLive();
}

/* features/classes-specialists.js */
runClassesSpecialists1();

async function loadClientsCache() {
  try {
    const snapshot = await fetchMyClientDocs();
    clientsCache = snapshot.docs.map(function (item) {
      return { email: item.id, name: item.data().name || item.id };
    });
  } catch (error) {
    clientsCache = [];
  }
}

async function refreshBoards() {
  if (!currentClass) return;
  progressCache = await loadProgressFor(currentClass.members);
  renderBoards();
  renderClassMembers();
}

function openLibraryForClass() {
  libraryContext = 'class';
  libBackLabel('back_program');
  suggestedCategory = '';
  showScreen(libraryScreen);
  loadLibrary();
}

function startLive() {
  stopLive();
  paintLiveState();
  if (!liveEnabled || !currentClass) return;

  try {
    const classId = currentClass.id;
    const unsubClass = onSnapshot(doc(db, 'classes', classId), function (snap) {
      if (!snap.exists()) return;
      const data = snap.data();
      currentClass.name = data.name;
      currentClass.sport = data.sport || '';
      currentClass.time = data.time || '';
      currentClass.exercises = Array.isArray(data.exercises) ? data.exercises : [];
      renderClassExercises(classExercisesList, currentClass, true);
    });
    /* الأعضاء بقوا في classMembers: اشتراك تاني عليهم */
    const unsubMembers = onSnapshot(query(collection(db, 'classMembers'), where('classId', '==', classId)), function (snap) {
      currentClass.members = snap.docs.map(function (item) { return item.data().email; });
      refreshBoards();
    });
    liveUnsub = function () { unsubClass(); unsubMembers(); };
  } catch (error) {
    liveUnsub = null;
  }
}

function stopLive() {
  if (liveUnsub) {
    try { liveUnsub(); } catch (error) { /* تجاهل */ }
    liveUnsub = null;
  }
}

liveToggle.addEventListener('click', function () {
  liveEnabled = !liveEnabled;
  localStorage.setItem('adam-live', liveEnabled ? 'on' : 'off');
  if (liveEnabled) startLive(); else { stopLive(); paintLiveState(); }
});

/* features/classes-specialists.js */
runClassesSpecialists2();

/* ---------- شاشة العميل — الكلاس ---------- */

let myClasses = [];

async function showClientClasses(notice) {
  const box = document.getElementById('client-class-body');
  box.innerHTML = '';
  if (notice) {
    const note = document.createElement('p');
    note.className = 'message class-book-msg';
    note.textContent = notice;
    box.appendChild(note);
  }

  let allClasses = [];
  try {
    /* العميل بيشوف عضويته هو بس وعدد الحاجزين، من غير إيميلات غيره */
    allClasses = await privateData.loadClasses({ staff: false, email: clientEmail });
  } catch (error) {
    allClasses = [];
  }

  const meLower = String(clientEmail || '').toLowerCase();
  myClasses = allClasses.filter(function (c) { return c.members.indexOf(meLower) !== -1; });
  const otherClasses = allClasses.filter(function (c) { return c.members.indexOf(meLower) === -1; });
  if (myClasses.length) await loadClientsCache();

  const memberBlock = function (cls, host) {
    const myPhoto = classPhotoEl(cls);
    if (myPhoto) host.appendChild(myPhoto);
    if (cls.sport) {
      const sub = document.createElement('p');
      sub.className = 'progress';
      sub.textContent = sportName(cls.sport);
      host.appendChild(sub);
    }
    host.appendChild(classInfoBox(cls));

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'mini-btn class-cancel-btn';
    cancelBtn.textContent = t('class_cancel_booking');
    cancelBtn.addEventListener('click', function () { cancelClassSpot(cls, cancelBtn); });
    host.appendChild(cancelBtn);

    const boards = document.createElement('div');
    host.appendChild(boards);
    (async function () {
      currentClass = cls;
      progressCache = await loadProgressFor(cls.members);
      const todayHead = document.createElement('h3');
      todayHead.textContent = t('today_board');
      boards.appendChild(todayHead);
      const todayUl = document.createElement('ul');
      todayUl.id = 'class-today';
      boards.appendChild(todayUl);
      const weekHead = document.createElement('h3');
      weekHead.textContent = t('week_board');
      boards.appendChild(weekHead);
      const weekUl = document.createElement('ul');
      weekUl.id = 'class-week';
      boards.appendChild(weekUl);
      // نعيد استخدام نفس الرسم بس على العناصر الجديدة
      renderBoardsInto(todayUl, weekUl, cls, clientEmail);
      if (cls.exercises.length) {
        const exHead = document.createElement('h3');
        exHead.textContent = t('class_exercises_title');
        boards.appendChild(exHead);
        const exList = document.createElement('ul');
        boards.appendChild(exList);
        renderClassExercises(exList, cls, false);
      }
    })();
  };

  // كلاس العميل مش عضو فيه: كل تفاصيله (صورة، ميعاد، مكان، مدرب، سعر، نسبة الحجز)، وتمارينه متاحة
  const otherBlock = function (cls, host) {
    const photo = classPhotoEl(cls);
    if (photo) host.appendChild(photo);
    if (cls.sport) {
      const sport = document.createElement('div');
      sport.className = 'class-meta';
      sport.textContent = sportName(cls.sport);
      host.appendChild(sport);
    }
    host.appendChild(classInfoBox(cls));
    host.appendChild(classBookButton(cls));
    if (cls.exercises.length) {
      const exToggle = document.createElement('button');
      exToggle.type = 'button';
      exToggle.className = 'mini-btn class-ex-toggle';
      exToggle.textContent = fill('count_ex', { n: cls.exercises.length });
      host.appendChild(exToggle);
      const exBox = document.createElement('div');
      exBox.className = 'hidden';
      const exList = document.createElement('ul');
      exBox.appendChild(exList);
      host.appendChild(exBox);
      exToggle.addEventListener('click', function () {
        const willOpen = exBox.classList.contains('hidden');
        exBox.classList.toggle('hidden', !willOpen);
        if (willOpen) renderClassExercises(exList, cls, false);
      });
    }
  };

  renderClassesView(box, {
    mine: myClasses, others: otherClasses, lang: lang, photo: classPhotoEl, count: classCount, capacity: classCapacity, info: classInfoBox,
    memberBlock: memberBlock, otherBlock: otherBlock, rerender: function () { showClientClasses(); },
  });
}

/* ---------- إعادة الرسم بعد تغيير اللغة ---------- */

function refreshAll() {
  /*
   * القوايم المنسدلة بتتبنى مرة واحدة وبتفضل في الصفحة حتى لو شاشتها
   * مخفية، فبنعيد بناءها دايمًا بعد تغيير اللغة — مش بس لو ظاهرة.
   */
  fillSectionPicker();
  fillBodyParts();
  fillTemplatePicker();
  fillMyLibSelects();
  fillPhoneCodeSelect();
  fillMealPicker();
  fillFoodCatSelect();
  fillSportSelect(document.getElementById('new-sport'), true);
  fillSportSelect(coachSport, true);
  fillSportSelect(clSport, true);
  fillSportTemplatePicker();
  // القوايم دي كانت بتتبني مرة واحدة بس وقت التحميل وبتفضل عالقة بلغة
  // التحميل الأولانية حتى لو المستخدم بدّل اللغة بعدين — لازم تتبنى تاني
  // هنا زي كل القوايم التانية فوق
  fillProviderPlanSpecialtySelect(newProviderPlanSpecialty);
  if (!complaintsScreen.classList.contains('hidden')) { setComplaintType(cmpType); loadClientComplaints(); }
  fillPlanDurationSelect(newPlanDurationSelect, 1);
  fillPlanDurationSelect(newProviderPlanDurationSelect, 1);
  fillStoreCategoryFilter();
  fillStorePayMethodSelect();
  paintLiveState();

  if (!welcomeScreen.classList.contains('hidden')) {
    renderWelcomePillarDetail(currentWelcomePillar);
    // البنود دي بتتبني بـ textContent وقت التحميل مش بـ data-t، فلازم
    // نعيد بناءها يدويًا بعد تغيير اللغة عشان محتواها يتترجم صح
    renderWelcomeFaq();
    renderAudienceDeck();
    loadWelcomeTeamPreview();
    loadWelcomeStories();
    loadWelcomeTrustStat();
    fillProviderApplySpecialtySelect();
  } else {
    welcomeLangDirty = true;
  }
  if (!calculatorsScreen.classList.contains('hidden')) fillCalcSelects();
  /* الشريط السفلي بيفضل ظاهر فوق شاشة «تقدّمي» كمان، فنعيد كتابته بأي شاشة هو ظاهر عليها */
  { const ab = document.getElementById('client-appbar'); if (ab && !ab.classList.contains('hidden') && clientScreen.classList.contains('hidden')) { try { renderRoleAppbar(appbarRole()); } catch (e) { /* اختياري */ } } }
  if (!progressScreen.classList.contains('hidden')) {
    fillCheckinSelects();
    /* ملخص «تقدّمي» والقوائم مبنية بنص ثابت وقت الرسم، فنعيد رسمها باللغة الجديدة */
    [renderSessionsPanel, renderInbodyList, renderCheckinList].forEach(function (fn) { try { fn(); } catch (e) { /* اختياري */ } });
  }
  if (!coachScreen.classList.contains('hidden')) {
    renderCoachBasics();
    if (coachMode === 'rehab') showRehab();
    else if (coachMode === 'nutrition') showNutrition();
    else if (coachMode === 'injuries') loadCoachInjuryReports();
    else showCoachDay();
  }
  /* شاشة العميل بتتعاد رسمها كمان لو اللغة اتغيّرت وهو على شاشة «تقدّمي» أو غيرها،
     عشان لما يرجع لتمرينه ميلاقيش الأيام والكروت بلغة قديمة */
  if (!clientScreen.classList.contains('hidden') || (clientEmail && !currentProviderEmail)) {
    renderAppbar();
    /* زرار «رجوع» و«صمّم تمرينك بنفسك» فوق الأقسام بيتكتبوا مرة واحدة وقت فتح القسم */
    try { ensureClientBackBars(); ensureOwnLinks(); } catch (e) { /* اختياري */ }
    renderVerifyBanner(auth.currentUser);
    if (clientMode === 'home') renderClientHome();
    renderSafetyBanner();
    renderCycleCard();
    if (safetySheet && !safetySheet.classList.contains('hidden')) renderSafetySheet();
    showClientDay();
    showClientRehab();
    showClientNutrition();
    showClientActivity();
    showClientClasses();
  }
  if (!foodScreen.classList.contains('hidden')) {
    renderFoodChips();
    renderFoodList();
  }
  if (!supplementsScreen.classList.contains('hidden')) {
    renderSuppChips();
    renderSuppList();
  }
  fillLeadInterestSelect();
  fillPhoneCodeSelect();
  renderHeroSlide();
  renderHeroBand();
  renderTeamStrip();
  /*
   * صفحات التخصص كانت بتترسم مرة واحدة وقت التحميل بس، فكانت بتفضل
   * عالقة بلغة أول تحميل: تفتح الصفحة بالعربي وتبدّل للإنجليزي فتلاقي
   * محتوى الصفحات لسه عربي. لازم تترسم تاني مع كل تبديل لغة زي أي
   * محتوى مبني بالجافاسكريبت
   */
  renderSpecPages();
  renderAudienceDeck();
  if (!onboardingScreen.classList.contains('hidden')) {
    renderHealthChips();
    renderPregnancyBox();
    renderCycleBox();
    renderReferrerRow();
  }
  if (!clientsScreen.classList.contains('hidden')) loadClients();
  if (!adminPanelScreen.classList.contains('hidden')) renderAdminTabs();
  /*
   * اللوحة مبنية بالجافاسكريبت، فلازم تترسم تاني مع تبديل اللغة —
   * من الذاكرة من غير ما نقرا فايرستور تاني
   */
  if (!adherenceScreen.classList.contains('hidden') && adhRows.length) renderAdherence();
  if (!clearanceScreen.classList.contains('hidden') && clearanceRows.length) renderClearanceList();
  if (!providersScreen.classList.contains('hidden')) { fillSpecialtySelect(); loadProviders(); }
  if (!providerHomeScreen.classList.contains('hidden') && currentProviderData) showProviderHome(currentProviderData);
  if (!onboardingScreen.classList.contains('hidden')) { fillGenderSelect(); fillDobSelects(); fillActivitySelect(); fillSportSelect(obSport, true); fillGoalSelect(); renderGenderRows(); renderActivityTiles(); renderSportGroupDial(); renderSportRows(); renderGoalTiles(); renderFocusChips(); fillWorkNatureSelect(); renderWorkNatureRows(); fillTrainingDaysSelect(); renderTrainingDaysRows(); renderScheduleRows(); renderChosenSports(); renderSourceRow(); fillSleepQualitySelect(); fillSleepExtraSelects(); applyOnboardingMode(); fillMealsPerDaySelect(); renderMealsPerDayRows(); renderExtraChoices(); mountFieldArt(); }
  if (!teamScreen.classList.contains('hidden')) loadTeamPicker(selectedTeam);
  if (!injuryScreen.classList.contains('hidden')) { refreshHotspots(); loadInjuryHistory(); }
  if (!teamViewScreen.classList.contains('hidden')) loadTeamView();
  if (!clientProfileScreen.classList.contains('hidden')) fillClientProfileSelects();
  if (!coachScreen.classList.contains('hidden')) { fillCoachMuscleSelect(); fillSportTemplatePicker(); }
  if (!clientConsultPanel.classList.contains('hidden')) loadClientConsult();
  if (!consultPanel.classList.contains('hidden')) renderCoachConsultRequests();
  if (!medLibraryScreen.classList.contains('hidden')) loadMedLibrary();
  if (!classesScreen.classList.contains('hidden')) renderClasses();
  if (!classDetailScreen.classList.contains('hidden')) { renderBoards(); renderClassMembers(); renderClassExercises(classExercisesList, currentClass, true); }
  if (!libraryScreen.classList.contains('hidden')) {
    rebuildLibraryFilters();
    renderLibrary();
  }
  if (!mylibScreen.classList.contains('hidden')) {
    renderMyLib();
  }
  if (!subscriptionScreen.classList.contains('hidden')) loadSubscriptionScreen();
  if (!adminPanelScreen.classList.contains('hidden')) loadAdminPanel();
  if (!trialEndedScreen.classList.contains('hidden')) showAccessLocked(currentAccessLockReason);
  if (!chatInboxScreen.classList.contains('hidden')) loadChatInbox();
  if (!chatScreen.classList.contains('hidden') && chatThread) {
    chatPaintHead();
    if (chatLastMessages.length) renderChatMessages(chatLastMessages);
    if (chatPanel && !chatPanel.classList.contains('hidden')) chatPanelPaint();
  }
  // تأكيد الإيميل والإشعارات — متبنيين بالجافاسكريبت فلازم يتعادوا هنا
  const verifyScr = document.getElementById('verify-screen');
  if (verifyScr && !verifyScr.classList.contains('hidden')) { paintVerifyText(); paintVerifyCooldown(); }
  const notifScr = document.getElementById('notif-screen');
  if (notifScr && !notifScr.classList.contains('hidden')) { renderNotifList(); renderPushBox(); }
  /* شاشات بتترسم بالجافاسكريبت وكانت بتفضل باللغة القديمة لو اتبدّلت وهي مفتوحة */
  const shown = function (id) { const el = document.getElementById(id); return el && !el.classList.contains('hidden'); };
  if (shown('hub-screen')) renderHub();
  if (shown('squads-screen')) renderSquadsList();
  if (shown('squad-screen') && squadCurrent) renderSquad();
  if (shown('plan-screen') && planCurrent) renderPlan();
  if (shown('provider-subscription-screen')) loadProviderSubscriptionScreen();
}

function showProviderHome(data) {
  currentProviderData = data;
  // صاحب المنصة (الحساب القديم) غالبًا مفيهوش مستند providers أصلاً، يعني
  // data ممكن توصل فاضية — في الحالة دي بنعتبر تخصصه "مدرب" افتراضيًا
  // عشان الأيقونة والتسمية تظهر صح من غير ما نضطر ننشئ مستند بس عشان كده
  const specs = providerSpecialties(data).length ? providerSpecialties(data) : (isLegacyCoachAccount() ? ['coach'] : []);
  phName.value = data.name || '';
  setSpecialtyLabel(providerHomeTitle, specs, data.name || (isLegacyCoachAccount() ? t('platform_owner_label') : ''));
  // التخصصات بتتعرض كخانات جنب بعض (مدرب · أخصائي تأهيل · أخصائي تغذية)
  // بدل سطر واحد مكتوب بفاصلات — أوضح بكتير لما يبقى أكتر من تخصص
  renderSpecialtyChips(providerHomeSpecialty, specs);

  /*
   * قبل كده كان صندوق التخصصات مخفي تمامًا عن صاحب المنصة، فماكانش
   * يقدر يزوّد لنفسه تخصص جديد (مثلاً خد كورس تغذية وعايز يضيفه).
   * دلوقتي الصندوق ظاهر للكل — وصاحب المنصة "مدرب" عنده مقفول بس
   * (مايقدرش يشيله) عشان مايفقدش صلاحياته وقائمة عملائه بالغلط،
   * وأي تخصص تاني يزوّده أو يشيله زي أي متخصص
   */
  if (phSpecialtyBox) phSpecialtyBox.classList.remove('hidden');
  fillSpecialtyCheckboxes(phSpecialtyMulti, specs, isLegacyCoachAccount() ? ['coach'] : []);

  phBio.value = data.bio || '';
  mountDocs(document.getElementById('ph-docs'), { db: db, email: authEmailLower(), lang: lang, kinds: ['certificate'] });
  if (phBioEn) phBioEn.value = data.bioEn || '';
  phCerts.value = data.certifications || '';
  pwFill(data);
  phPickedImage = data.photo || '';

  if (data.photo) {
    phPhotoPreview.src = data.photo;
    phPhotoBox.classList.remove('hidden');
    phPhotoLabel.textContent = t('image_chosen');
  } else {
    phPhotoPreview.removeAttribute('src');
    phPhotoBox.classList.add('hidden');
    phPhotoLabel.textContent = t('choose_photo');
  }

  providerHomeMessage.textContent = '';
  // التخصص المستني موافقة بيتعلّم عليه في الخانات كمان عشان مايختفيش
  fillSpecialtyCheckboxes(phSpecialtyMulti, specs.concat(providerPendingSpecialties(data)),
    isLegacyCoachAccount() ? ['coach'] : []);
  renderPendingSpecialtyNote();
  renderMyLibraryAccess();
  phOpenMedlibBtn.classList.toggle('hidden', !specialtiesHaveFlag(specs, 'medical'));
  applyLibraryLock(phOpenMedlibBtn, 'medical');
  phBackBtn.classList.remove('hidden');
  loadProviderOwnReviews();
}

/* features/classes-specialists.js */
runClassesSpecialists3();

/* ---------- بروفايل المتخصص: صورة + نبذة + شهادات ---------- */

phPhoto.addEventListener('change', async function () {
  const file = phPhoto.files[0];
  if (!file) return;

  if (file.size > MAX_SOURCE_BYTES) {
    providerHomeMessage.textContent = t('image_too_big');
    phPhoto.value = '';
    return;
  }

  providerHomeMessage.textContent = t('preparing_image');
  try {
    phPickedImage = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
    phPhotoPreview.src = phPickedImage;
    phPhotoBox.classList.remove('hidden');
    phPhotoLabel.textContent = t('image_chosen');
    providerHomeMessage.textContent = '';
  } catch (error) {
    providerHomeMessage.textContent = t('image_failed');
  }
});

document.getElementById('ph-photo-remove').addEventListener('click', function () {
  phPickedImage = '';
  phPhoto.value = '';
  phPhotoPreview.removeAttribute('src');
  phPhotoBox.classList.add('hidden');
  phPhotoLabel.textContent = t('choose_photo');
});

document.getElementById('ph-save-btn').addEventListener('click', async function () {
  const updated = {
    name: phName.value.trim(),
    bio: phBio.value.trim(),
    bioEn: phBioEn ? phBioEn.value.trim().slice(0, 600) : '',
    certifications: phCerts.value.trim(),
    photo: phPickedImage
  };
  Object.assign(updated, pwRead());

  // مهم: صاحب المنصة (الحساب القديم) مفيهوش مستند providers أصلاً —
  // أول مرة يحفظ بروفايله هينشئ المستند ده لأول مرة، فلازم نحط فيه
  // specialty:'coach' صراحةً من غير ما نسيبه فاضي، عشان تسجيل الدخول
  // الجاي يعرف يتعامل معاه كمدرب صح (زي الشرح في onAuthStateChanged)
  // من غير ما يفقد صلاحياته أو قائمة عملائه. غير كده، المتخصص بيختار
  // تخصصاته بنفسه (ممكن أكتر من واحد) من صناديق الاختيار
  let picked = readSpecialtyCheckboxes(phSpecialtyMulti);
  if (isLegacyCoachAccount() && picked.indexOf('coach') === -1) {
    // حزام أمان: حتى لو حصل أي خلل في الواجهة، صاحب المنصة يفضل مدرب
    picked = ['coach'].concat(picked);
  }
  if (!picked.length) {
    providerHomeMessage.textContent = t('need_one_specialty');
    return;
  }

  /*
   * التخصص الجديد مابيشتغلش على طول — بيروح لصاحب المنصة عشان
   * يوافق عليه. اللي معتمد قبل كده بيفضل شغال، والشيل مش محتاج
   * موافقة (المتخصص حر يسيب تخصص في أي وقت).
   * صاحب المنصة والفريق الإداري موافقتهم فورية على نفسهم.
   */
  const alreadyApproved = providerSpecialties(currentProviderData);
  const keptApproved = picked.filter(function (key) { return alreadyApproved.indexOf(key) !== -1; });
  const requested = picked.filter(function (key) { return alreadyApproved.indexOf(key) === -1; });

  let newSpecialties;
  let stillPending = [];

  if (isFullAdminAccount()) {
    newSpecialties = picked;
  } else {
    if (!keptApproved.length) {
      // مايقدرش يشيل آخر تخصص معتمد وإلا هيقفل على نفسه كل حاجة
      providerHomeMessage.textContent = t('need_one_approved_specialty');
      return;
    }
    newSpecialties = keptApproved;
    stillPending = requested;
  }

  updated.specialties = newSpecialties;
  updated.pendingSpecialties = stillPending;
  // "مدرب" بيفضل التخصص الأساسي لو موجود — عشان شاشات كتير بتتعامل
  // مع specialty كقيمة واحدة وبتتوقع المدرب فيها
  updated.specialty = newSpecialties.indexOf('coach') !== -1 ? 'coach' : newSpecialties[0];
  updated.isMedical = specialtiesHaveFlag(newSpecialties, 'medical');

  providerHomeMessage.textContent = t('saving');
  try {
    await setDoc(doc(db, 'providers', currentProviderEmail), updated, { merge: true });
    currentProviderData = Object.assign({}, currentProviderData, updated);
    syncProviderPublic(currentProviderEmail, currentProviderData);
    currentProviderSpecialties = newSpecialties;
    currentProviderSpecialty = newSpecialties.indexOf('coach') !== -1 ? 'coach' : (newSpecialties[0] || '');
    applyCoachScopeTabs();
    phOpenMedlibBtn.classList.toggle('hidden', !specialtiesHaveFlag(newSpecialties, 'medical'));
    renderSpecialtyChips(providerHomeSpecialty, newSpecialties);
    setSpecialtyLabel(providerHomeTitle, newSpecialties, updated.name || '');
    renderPendingSpecialtyNote();
    // الخانات بتترسم تاني عشان التخصص المستني يبان بشكله الصح
    fillSpecialtyCheckboxes(phSpecialtyMulti, newSpecialties.concat(stillPending),
      isLegacyCoachAccount() ? ['coach'] : []);
    if (stillPending.length) {
      setStatusMessage(providerHomeMessage,
        fill('specialty_sent_for_review', { list: specialtyListName(stillPending) }), 'success');
    } else {
      setStatusMessage(providerHomeMessage, t('profile_saved'), 'success');
    }
  } catch (error) {
    providerHomeMessage.textContent = problemText(error);
  }
});

/* features/about-page.js */
runAboutPage1();

/* ---------- صفحات التخصصات تحت الكاروسيل ---------- */

// داخل تطبيق iPhone لا تظهر الاستشارة الطبية (قاعدة أبل 5.1.1(ix))
const IOS_APP = document.documentElement.classList.contains('ios-app');

/* features/about-page.js */
runAboutPage2();
/* صفحات التخصصات تحت الكاروسيل — في features/spec-pages.js */
initSpecPages({ REHAB_TEMPLATES, FOOD_LIBRARY, t, localiseReps, WELCOME_PILLAR_KEYS, getLang: function () { return lang; } });

/* features/about-page.js */
runAboutPage3();

initLanding({ auth, t, fill, welcomeScreen, loginScreen, signupScreen, signupMessage, providerSpecialties, specialtiesHaveFlag, specialtyListName, problemText, showScreen, loginMessage, googleSignIn, iconSvg, IOS_APP, showSpecPage, ratingStatsFor });
initWelcomeC({ apple: appleSignIn,
  openLogin: function () { loginMessage.textContent = ''; showScreen(loginScreen); },
  openSignup: function () { signupMessage.textContent = ''; showScreen(signupScreen); }
});
(function () {
  const box = document.getElementById('signup-acct');
  if (box) box.addEventListener('click', function (e) {
    const b = e.target.closest('[data-acct]');
    if (!b || b.dataset.acct === 'client') return;
    if (window.ADAM_ACCT_TYPE) window.ADAM_ACCT_TYPE.open(b.dataset.acct);
  });
})();

/* ============================ بيانات العميل الأولى ============================ */

const CHECK_ICON = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12 9 17 20 6"></polyline></svg>';

/* features/about-page.js */
runAboutPage4();

/* features/intake.js */
runIntake1();

/*
 * من يوم واحد لسبعة: في ناس مش قادرة غير يوم، وفي ناس بتتمرن كل يوم.
 * ومن وجبة واحدة: اللي بيعمل صيام متقطع ممكن ياكل وجبة أو اتنين بس
 */
const TRAINING_DAYS_KEYS = ['1', '2', '3', '4', '5', '6', '7'];
const MEALS_PER_DAY_KEYS = ['1', '2', '3', '4', '5', '6'];

/* features/intake.js */
runIntake2();

/*
 * شكل النوم مش عدد ساعاته بس. النوم المتقطع (أب بيصحى لعياله،
 * ورديات، أرق) معناه استشفاء أقل — والبرنامج المفروض يتبني على كده
 */
const SLEEP_QUALITY_KEYS = ['solid', 'broken', 'short', 'shifts'];

const SLEEP_QUALITY_ICONS = {
  solid:  onbTag(ONB_ART.sleep.solid),
  broken: onbTag(ONB_ART.sleep.broken),
  short:  onbTag(ONB_ART.sleep.short),
  shifts: onbTag(ONB_ART.sleep.shifts)
};

const MONTH_NAMES = {
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
};

const ACTIVITY_LEVELS = ['sedentary', 'light', 'moderate', 'active', 'very_active'];

/* features/intake.js */
runIntake3();

const GOAL_KEYS = ['lose_weight', 'build_muscle', 'general_fitness', 'performance', 'rehab_recovery'];

/* features/intake.js */
runIntake4();
let selectedSportGroup = '';

function renderSportGroupDial() {
  renderSportGroupTiles(selectedSportGroup, sportGroupName, function (key) {
    if (selectedSportGroup !== key) {
      selectedSportGroup = key;
      obSport.value = '';
    }
    renderSportGroupDial();
    renderSportRows();
  });
}

/* بنعيد كتابة حصص يوم واحد كلها مرة واحدة: [{ sport, time }] */
function setDaySchedule(dayIndex, sessions) {
  const others = obSchedule.filter(function (r) { return r.day !== dayIndex; });
  const mine = sessions.filter(function (r) { return r.sport; }).slice(0, MAX_DAY_SESSIONS)
    .map(function (r) { return { day: dayIndex, sport: r.sport, time: r.time || '' }; });
  obSchedule = others.concat(mine);
  obSchedule.sort(function (a, b) { return a.day - b.day; });
}

/* صورة اليوم: رياضته، أو الجيم، أو راحة */
function schedArtFor(id) {
  if (!id) return 'sleep-solid';
  const top = { powerlifting: 'sp-powerlifting', bodybuilding: 'sp-bodybuilding', running: 'sp-running', swimming: 'sp-swimming', football: 'sp-football', yoga: 'sp-yoga', fitness: 'sp-fitness', gym: 'sp-fitness', general: 'sp-beginner' };
  if (top[id]) return top[id];
  const group = (sportById(id) || {}).group;
  return ['endurance', 'team', 'racket', 'combat', 'water', 'athletics'].indexOf(group) !== -1 ? 'spg-' + group : 'sp-powerlifting';
}

function renderScheduleRows() {
  const block = document.getElementById('ob-sched-block');
  const rows = document.getElementById('ob-sched-rows');
  if (!block || !rows) return;

  // مفيش رياضة مختارة = مفيش جدول
  block.classList.toggle('hidden', !obSports.length);
  if (!obSports.length) { obSchedule = obSchedule.filter(function (r) { return r.sport === 'gym'; }); return; }

  rows.innerHTML = '';
  const dayNames = days();
  // "جيم" دايمًا موجود — عشان اللي بيلعب سباحة ويروح الجيم كمان
  const options = obSports.indexOf('gym') === -1 ? obSports.concat(['gym']) : obSports.slice();

  for (let i = 0; i < 7; i++) {
    const sessions = scheduleFor(i).map(function (r) { return { sport: r.sport, time: r.time }; });
    // يوم فاضي بيظهر بصف واحد "— مفيش —"
    const shown = sessions.length ? sessions : [{ sport: '', time: '' }];

    const dayBox = document.createElement('div');
    dayBox.className = 'sched-day-box' + (sessions.length > 1 ? ' multi' : '');
    dayBox.dataset.day = String(i);

    shown.forEach(function (session, index) {
      const row = document.createElement('div');
      row.className = 'sched-row' + (session.sport ? ' on' : '') + (index ? ' extra' : '');
      const pic = document.createElement('img');
      pic.className = 'sched-pic';
      pic.alt = '';
      pic.setAttribute('aria-hidden', 'true');
      pic.setAttribute('data-art', schedArtFor(session.sport));
      pic.src = onbArtUrl(schedArtFor(session.sport));
      row.appendChild(pic);

      const name = document.createElement('span');
      name.className = 'sched-day';
      name.textContent = index ? fill('sched_session_n', { n: index + 1 }) : dayNames[i];
      row.appendChild(name);

      const pick = document.createElement('select');
      pick.className = 'sched-sport';
      const none = document.createElement('option');
      none.value = '';
      none.textContent = t('obc_rest');
      pick.appendChild(none);
      options.forEach(function (key) {
        const opt = document.createElement('option');
        opt.value = key;
        opt.textContent = sportName(key);
        pick.appendChild(opt);
      });
      pick.value = session.sport || '';
      row.appendChild(pick);

      const time = document.createElement('input');
      time.type = 'time';
      time.className = 'sched-time';
      time.value = session.time || '';
      time.disabled = !session.sport;
      row.appendChild(time);
      if (!session.sport) {
        const rest = document.createElement('span');
        rest.className = 'sched-rest-note';
        rest.textContent = t('obc_rest_day');
        row.appendChild(rest);
      }

      pick.addEventListener('change', function () {
        // "مفيش" على حصة زيادة = امسحها
        shown[index] = { sport: pick.value, time: time.value };
        setDaySchedule(i, shown);
        renderScheduleRows();
        updateObProgress();
      });
      time.addEventListener('change', function () {
        shown[index] = { sport: pick.value, time: time.value };
        setDaySchedule(i, shown);
      });

      dayBox.appendChild(row);
    });

    if (sessions.length && sessions.length < MAX_DAY_SESSIONS) {
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'sched-add';
      add.textContent = t('sched_add');
      add.addEventListener('click', function () {
        // الحصة الجديدة بتبدأ برياضة مختلفة عن اللي قبلها لو فيه
        const now = scheduleFor(i).map(function (r) { return { sport: r.sport, time: r.time }; });
        const used = now.map(function (r) { return r.sport; });
        const fresh = options.filter(function (k) { return used.indexOf(k) === -1; })[0] || options[0];
        setDaySchedule(i, now.concat([{ sport: fresh, time: '' }]));
        renderScheduleRows();
        updateObProgress();
      });
      dayBox.appendChild(add);
    }

    rows.appendChild(dayBox);
  }
}

/* الرياضات اللي اختارها كشرايح فوق — عشان يشوفها وهو بيلف على المجموعات */
function renderChosenSports() {
  const box = document.getElementById('ob-chosen-sports');
  if (!box) return;
  box.innerHTML = '';
  box.classList.toggle('hidden', !obSports.length);
  obSports.forEach(function (key) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chosen-chip';
    chip.appendChild(document.createTextNode(sportName(key)));
    const x = document.createElement('span');
    x.className = 'chosen-x';
    x.appendChild(iconSvg('close', 'ui-icon'));
    chip.appendChild(x);
    chip.addEventListener('click', function () {
      toggleInList(obSports, key);
      obSport.value = obSports[0] || '';
      obSchedule = obSchedule.filter(function (r) { return r.sport !== key; });
      renderSportRows();
      renderChosenSports();
      renderScheduleRows();
      updateObProgress();
    });
    box.appendChild(chip);
  });
}

/* features/intake.js */
runIntake5();

function resetObPhoto(existingPhoto) {
  obPickedImage = existingPhoto || '';
  if (existingPhoto) {
    obPhotoPreview.src = existingPhoto;
    obPhotoBox.classList.remove('hidden');
    obPhotoLabel.textContent = t('image_chosen');
  } else {
    obPhotoPreview.removeAttribute('src');
    obPhotoBox.classList.add('hidden');
    obPhotoLabel.textContent = t('obc_add_photo');
  }
}
let obBgStage = -1;

function updateObProgress() {
  const done = OB_FIELDS.filter(function (fn) {
    try { return fn(); } catch (error) { return false; }
  }).length;
  const pct = Math.round((done / OB_FIELDS.length) * 100);

  const fill = document.getElementById('ob-progress-fill');
  const note = document.getElementById('ob-progress-note');
  if (fill) fill.style.width = pct + '%';
  if (note) {
    note.textContent = pct >= 100
      ? t('ob_progress_done')
      : fill_('ob_progress_note', { done: done, total: OB_FIELDS.length });
  }

  // الخلفية بتترقّى كل ما يخلّص شوية — إحساس بالتقدّم من غير كلام
  const stage = Math.min(OB_BG_STAGES.length - 1, Math.floor((done / OB_FIELDS.length) * OB_BG_STAGES.length));
  if (stage !== obBgStage) {
    obBgStage = stage;
    const key = OB_BG_STAGES[stage];
    const colors = { training: 'var(--adam-green)', rehab: '#f97316', nutrition: '#38bdf8',
                     medical: '#a78bfa', psych: '#f472b6', progress: '#fbbf24' };
    const layer = document.getElementById('ob-bg');
    if (layer) {
      layer.innerHTML = '<svg width="100%" height="100%" aria-hidden="true">'
        + '<defs>' + specBackdrop(key, colors[key]) + '</defs>'
        + '<rect width="100%" height="100%" fill="url(#bgpat)"/></svg>';
      layer.classList.remove('ob-bg-in');
      void layer.offsetWidth;
      layer.classList.add('ob-bg-in');
    }
  }
}

/* صفحة السيدات للبنت بس، وجدول الأسبوع لما يكون فيه رياضة */
function obSkipStep(n) {
  if (n === 5) return obGender.value !== 'female';
  if (n === 19) return !obSports.length;
  return false;
}

function obGoStep(n, scroll) {
  const dir = n >= obStep ? 1 : -1;
  n = Math.max(1, Math.min(OB_STEP_COUNT, n));
  while (n > 1 && n < OB_STEP_COUNT && obSkipStep(n)) n += dir;
  obStep = n;
  obRenderStep();
  if (scroll !== false) {
    const screen = document.getElementById('onboarding-screen');
    if (screen) window.scrollTo({ top: Math.max(0, screen.getBoundingClientRect().top + window.scrollY - 12), behavior: 'smooth' });
  }
}

function obResetSteps() { obStep = 1; obRenderStep(); }

/* features/intake.js */
runIntake6();

function prefillOnboarding(data) {
  if (window.__adamObPrefill) window.__adamObPrefill(data);
  renderBodyTypes();
  // نرسم الخلفية وشريط التقدّم من أول لحظة، مش بعد أول كتابة
  obBgStage = -1;
  setTimeout(updateObProgress, 0);
  fillGenderSelect();
  fillDobSelects();
  fillActivitySelect();
  fillSportSelect(obSport, true);
  fillGoalSelect();
  fillPhoneCodeSelect();

  const phoneParts = splitStoredPhone(data && data.phone);
  /* اللي دخل بجوجل: اسمه جاي جاهز */
  obName.value = (data && data.name) || (auth.currentUser && auth.currentUser.displayName) || '';
  obPhoneCode.value = phoneParts.code;
  obPhone.value = phoneParts.number;
  obGender.value = (data && data.gender) || '';
  const bodySelect = document.getElementById('ob-body');
  if (bodySelect) bodySelect.value = (data && data.bodyType) || '';
  renderBodyTypes();

  /* الحالة الصحية بتتقرا من مستندها الخاص، مش من مستند العميل */
  const health = clientHealth || blankHealth();
  obConditions = health.conditions.slice();
  obPregnant = health.pregnancy.active;
  obPostpartum = health.postpartum;
  const pregWeek = document.getElementById('ob-preg-week');
  if (pregWeek) pregWeek.value = health.pregnancy.week || '';
  const healthNote = document.getElementById('ob-health-note');
  const noteLines = String(health.note || '').split('\n');
  const seesDoctor = noteLines.indexOf(OB_DOCTOR_LINE) !== -1;
  setObDoctor(seesDoctor ? 'yes' : '');
  if (healthNote) healthNote.value = noteLines.filter(function (l) { return l !== OB_DOCTOR_LINE; }).join('\n').trim();

  obCycleTrack = health.cycle.track;
  const cycLast = document.getElementById('ob-cycle-last');
  const cycLen = document.getElementById('ob-cycle-len');
  if (cycLast) cycLast.value = health.cycle.lastPeriod || '';
  if (cycLen) cycLen.value = health.cycle.length || '';
  const cycBleed = document.getElementById('ob-cycle-bleed');
  if (cycBleed) cycBleed.value = health.cycle.bleed || '';

  renderHealthChips();
  renderPregnancyBox();
  renderCycleBox();

  obReferrer = (data && data.referredBy) || '';
  obSource = (data && data.heardFrom) || '';
  const srcOther = document.getElementById('ob-source-other');
  if (srcOther) srcOther.value = (data && data.heardFromNote) || '';
  renderSourceRow();
  loadReferrerChosen(obReferrer).then(renderReferrerRow);
  obDobDay.value = (data && data.dob && data.dob.day) || '';
  obDobMonth.value = (data && data.dob && data.dob.month) || '';
  obDobYear.value = (data && data.dob && data.dob.year) || '';
  obWeight.value = (data && data.weight) || '';
  obHeight.value = (data && data.height) || '';
  obActivity.value = (data && data.activity) || '';
  obSport.value = (data && data.sport) || '';
  /* التوافق مع القديم: عميل قديم عنده رياضة واحدة بتتحوّل لقايمة */
  obSports = (data && Array.isArray(data.sports) && data.sports.length)
    ? data.sports.slice()
    : ((data && data.sport) ? [data.sport] : []);
  obGoals = (data && Array.isArray(data.goals) && data.goals.length)
    ? data.goals.slice()
    : ((data && data.goal) ? [data.goal] : []);
  obSchedule = (data && Array.isArray(data.sportSchedule)) ? data.sportSchedule.slice() : [];
  renderChosenSports();
  renderScheduleRows();
  obGoal.value = (data && data.goal) || '';

  const existingSport = sportById(obSport.value);
  selectedSportGroup = existingSport ? existingSport.group : '';

  renderGenderRows();
  renderActivityTiles();
  renderSportGroupDial();
  renderSportRows();
  renderGoalTiles();

  obFocus = (data && Array.isArray(data.focus)) ? data.focus.slice() : [];
  renderFocusChips();

  fillWorkNatureSelect();
  fillTrainingDaysSelect();
  fillMealsPerDaySelect();
  obWorkNature.value = (data && data.workNature) || '';
  obTrainingDays.value = (data && data.trainingDaysPref) || '';
  obSleepTime.value = (data && data.sleepTime) || '';
  /*
   * الترتيب هنا مهم: القوايم دي بتتبني بالجافاسكريبت، ولو حطينا
   * القيمة قبل ما الاختيارات تتعمل بتتجاهل والعميل يلاقي إجاباته
   * عن النوم فاضية. نبنيها الأول وبعدين نحطها
   */
  fillSleepQualitySelect();
  fillSleepExtraSelects();
  if (obSleepQuality) obSleepQuality.value = (data && data.sleepQuality) || '';
  if (obSleepHours) obSleepHours.value = (data && data.sleepHours) || '';
  if (obSleepBlocks) obSleepBlocks.value = (data && data.sleepBlocks) || '';
  renderSleepQualityRows();
  renderSleepHoursRows();
  renderSleepBlocksRows();
  obWakeTime.value = (data && data.wakeTime) || '';
  obMealsPerDay.value = (data && data.mealsPerDay) || '';
  obFoodLikes = cleanFoodPrefs(data && data.foodLikes);
  obFoodDislikes = cleanFoodPrefs(data && data.foodDislikes);
  renderObFoodPrefs();
  obFirstMealTime.value = (data && data.firstMealTime) || '';
  obLastMealTime.value = (data && data.lastMealTime) || '';
  setObMealTimes(data && data.mealTimes);
  renderWorkNatureRows();
  renderTrainingDaysRows();
  renderMealsPerDayRows();

  obHealthConsentPrev = (data && data.healthConsentAt) || '';
  document.getElementById('ob-health-consent').checked = !!obHealthConsentPrev;
  obPainFlag.checked = !!(data && data.painFlag);
  obPainNote.value = (data && data.painNote) || '';
  obPainNote.classList.toggle('hidden', !obPainFlag.checked);
  setObHealthDeclined(false);
  [['ob-level', 'fitnessLevel'], ['ob-place', 'trainingPlace'], ['ob-contact', 'contactPref']].forEach(function (row) {
    const el = document.getElementById(row[0]);
    if (!el) return;
    const v = (data && data[row[1]]) || '';
    el.innerHTML = '';
    el.add(new Option(v, v));
    el.value = v;
  });
  renderExtraChoices();

  resetObPhoto(data && data.photo);
  mountFieldArt();

  onboardingMessage.textContent = '';
}

obPhoto.addEventListener('change', async function () {
  const file = obPhoto.files[0];
  if (!file) return;

  if (file.size > MAX_SOURCE_BYTES) {
    onboardingMessage.textContent = t('image_too_big');
    obPhoto.value = '';
    return;
  }

  onboardingMessage.textContent = t('preparing_image');
  try {
    obPickedImage = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
    obPhotoPreview.src = obPickedImage;
    obPhotoBox.classList.remove('hidden');
    obPhotoLabel.textContent = t('image_chosen');
    onboardingMessage.textContent = '';
  } catch (error) {
    onboardingMessage.textContent = t('image_failed');
    resetObPhoto('');
    obPhoto.value = '';
  }
});

/* features/intake.js */
runIntake7();

var obHealthConsentPrev = '';
document.getElementById('ob-next-btn').addEventListener('click', async function () {
  const name = obName.value.trim();
  const gender = obGender.value;
  const dobDay = Number(obDobDay.value);
  const dobMonth = Number(obDobMonth.value);
  const dobYear = Number(obDobYear.value);
  const age = calcAge(dobDay, dobMonth, dobYear);
  const weight = Number(obWeight.value);
  const height = Number(obHeight.value);
  const activity = obActivity.value;
  const goal = obGoal.value;

  if (!name || !gender || !dobDay || !dobMonth || !dobYear || !age || !weight || !height || !activity || !goal) {
    onboardingMessage.textContent = t('need_onboarding_fields');
    /*
     * الاستمارة طويلة والرسالة في آخرها — العميل كان بيدوس "التالي"
     * ومايحصلش حاجة من غير ما يعرف ليه. دلوقتي بنوديه على أول
     * خانة ناقصة بنفسه
     */
    scrollToFirstMissing([
      [name, obName],
      [gender, document.getElementById('ob-gender-rows')],
      [dobDay && dobMonth && dobYear, obDobDay],
      [weight, obWeight],
      [height, obHeight],
      [activity, document.getElementById('ob-activity-rows')],
      [goal, document.getElementById('goal-ring')]
    ]);
    return;
  }

  const healthConsentBox = document.getElementById('ob-health-consent');
  /* «ليس الآن» (أو تعديل من غير أي بيانات صحية) = نحفظ من غير بيانات صحية */
  const noteEl = document.getElementById('ob-health-note');
  const hasHealthInput = !!(obConditions.length || obPregnant || obPostpartum || obCycleTrack || obPainFlag.checked || obDoctor === 'yes' || (noteEl && noteEl.value.trim()));
  const skipHealth = !healthConsentBox.checked && !obHealthConsentPrev && (onboardingEditMode ? !hasHealthInput : obHealthDeclined);
  if (!healthConsentBox.checked && !skipHealth) {
    onboardingMessage.textContent = t('ob_health_consent_needed');
    if (obStepsOn()) obGoStep(obStepOf(healthConsentBox), false);
    healthConsentBox.focus();
    return;
  }

  /*
   * رقم الموبايل إجباري دلوقتي وبيتراجع قبل الحفظ — ده الرقم اللي
   * المدرب هيتواصل بيه، فرقم ناقص أو زايد معناه عميل ضايع
   */
  const phoneCheck = validatePhone(obPhoneCode.value, obPhone.value, true);
  if (!phoneCheck.ok) {
    onboardingMessage.textContent = phoneErrorText(obPhoneCode.value, phoneCheck.error);
    obPhone.classList.add('field-error');
    if (obStepsOn()) obGoStep(obStepOf(obPhone), false);
    obPhone.focus();
    return;
  }
  obPhone.classList.remove('field-error');

  onboardingMessage.textContent = t('saving');
  try {
    const clientPayload = {
      name: name,
      phone: obPhoneCode.value + ' ' + phoneCheck.digits,
      bodyType: (document.getElementById('ob-body') || {}).value || '',
      gender: gender,
      dob: { day: dobDay, month: dobMonth, year: dobYear },
      age: age,
      guardianConsent: age < 18 ? !!(document.getElementById('ob-guardian') || {}).checked : false,
      weight: weight,
      height: height,
      activity: activity,
      sport: obSports[0] || obSport.value || '',
      sports: obSports.slice(),
      goals: obGoals.slice(),
      sportSchedule: obSchedule.slice(),
      goal: obGoals[0] || goal,
      focus: obFocus.slice(),
      workNature: obWorkNature.value || '',
      trainingDaysPref: obTrainingDays.value || '',
      sleepTime: obSleepTime.value || '',
      sleepQuality: (obSleepQuality && obSleepQuality.value) || '',
      sleepHours: (obSleepHours && obSleepHours.value) || '',
      sleepBlocks: (obSleepBlocks && obSleepBlocks.value) || '',
      wakeTime: obWakeTime.value || '',
      mealsPerDay: obMealsPerDay.value || '',
      foodLikes: cleanFoodPrefs(obFoodLikes),
      foodDislikes: cleanFoodPrefs(obFoodDislikes),
      firstMealTime: obFirstMealTime.value || '',
      lastMealTime: obLastMealTime.value || '',
      mealTimes: readObMealTimes(obFirstMealTime.value || '', obLastMealTime.value || ''),
      referredBy: obReferrer,
      heardFrom: obSource,
      heardFromNote: obSource === 'other'
        ? ((document.getElementById('ob-source-other') || {}).value || '').trim()
        : '',
      painFlag: !skipHealth && obPainFlag.checked,
      painNote: !skipHealth && obPainFlag.checked ? obPainNote.value.trim() : '',
      healthConsentAt: skipHealth ? '' : (obHealthConsentPrev || new Date().toISOString()),
      /* موافقة الشروط والخصوصية من شاشة «حساب جديد» (adam-consent.js) */
      ...(function () { const c = window.__adamConsent && window.__adamConsent.get(); return c ? { termsConsentAt: c.at, termsVersion: c.v } : {}; })(),
      photo: obPickedImage
    };
    Object.assign(clientPayload, window.__adamObExtra ? window.__adamObExtra() : {}, { onboardingPartial: false });
    [['ob-level', 'fitnessLevel'], ['ob-place', 'trainingPlace'], ['ob-contact', 'contactPref']].forEach(function (row) {
      const v = (document.getElementById(row[0]) || {}).value;
      if (v) clientPayload[row[1]] = v;
    });
    // تجربة مجانية 30 يوم — بس لحساب اتعمل لوحده من صفحة التعريف
    if (onboardingIsNewSignup) {
      /* UTC زي ما قواعد Firestore متوقعة — التاريخ المحلي كان بيترفض
         (permission-denied) فالحساب الجديد ما يقدرش يكمّل. النتيجة إن حساب
         بيسجّل بين ١٢ و٢ الصبح بيتسجل بتاريخ أمس، وده بيخليه «قديم» —
         وده الاتجاه الآمن: وصول دائم بدل ما يتقفل */
      clientPayload.trialStartedAt = new Date().toISOString().slice(0, 10);
      /* جه من لينك صاحبه؟ بنسجّل مين دعاه عشان صاحب المنصة يكافئ الاتنين */
      const inviter = await socInviterFromLink();
      if (inviter && inviter.email !== onboardingEmail) {
        clientPayload.invitedBy = inviter.email;
        clientPayload.invitedByName = inviter.name;
      }
    }
    await setDoc(doc(db, 'clients', onboardingEmail), clientPayload, { merge: true });

    /*
     * الحالة الصحية بتتحفظ في مستند منفصل بصلاحيات أضيق — مش جوه
     * مستند العميل، لأن قايمة العملاء بيقراها كل المتخصصين عشان
     * البحث، والبيانات دي مش المفروض توصل غير لفريقه هو
     */
    const healthPayload = healthPayloadFromForm();
    if (obDoctor === 'yes') healthPayload.note = (healthPayload.note ? healthPayload.note + '\n' : '') + OB_DOCTOR_LINE;
    if (!skipHealth && (!healthIsEmpty(normalizeHealth(healthPayload)) || (clientHealth && !healthIsEmpty(clientHealth)))) {
      await setDoc(doc(db, 'health', onboardingEmail), healthPayload, { merge: true });
    }

    onboardingMessage.textContent = '';

    /* وضع التعديل: بيرجع لشاشته على طول — مش بيعدّي على اختيار الفريق تاني */
    if (onboardingEditMode) {
      onboardingEditMode = false;
      applyOnboardingMode();
      showScreen(clientScreen);
      loadClient(onboardingEmail);
      return;
    }

    teamEditEmail = onboardingEmail;
    teamEditMode = 'onboarding';
    teamSaveBtn.textContent = t('team_save');
    teamSkipBtn.classList.remove('hidden');
    teamBackBtn.classList.add('hidden');
    showScreen(teamScreen);
    loadTeamPicker();
  } catch (error) {
    onboardingMessage.textContent = problemText(error);
  }
});

/* ============================================================
   الحالات الخاصة — أمراض مزمنة وحمل
   العميل اللي بيجي مش رياضي بالضرورة، وحتى الرياضي ممكن يكون
   عنده حاجة. البرنامج هنا مش بيتغيّر لوحده — بيتوقف لحد ما
   الطبيب يكتب إذنه، والمدرب يشوف الاحتياطات قدام عينه.
   ============================================================ */

/* health/{email} = { conditions:[], pregnancy:{...}, postpartum:bool, note:'', clearance:{...} } */
let clientHealth = null;
let obConditions = [];
let obPregnant = false;
let obPostpartum = false;

/* متابعة الدورة تبدأ من تاريخ آخر دورة المكتوب في البيانات الصحية */
window.__adamCycle = function () {
  return (clientHealth && clientHealth.cycle) || null;
};

/* قسم الحمل في ADAM+ */
window.__adamPreg = function () {
  const h = clientHealth;
  return { key: clientEmail || '', active: !!(h && h.pregnancy && h.pregnancy.active), week: (h && h.pregnancy && h.pregnancy.week) || 0, eating: !!(h && (h.conditions || []).indexOf('eating') !== -1) };
};

/* ADAM+ (الصيام) بيسأل من غير ما يقرأ بيانات الصحة نفسها */
window.__adamFastingRisk = function () {
  const h = clientHealth;
  return !!h && !!((h.pregnancy && h.pregnancy.active) || h.postpartum ||
    (h.conditions || []).some(function (k) { return k === 'diabetes_t1' || k === 'diabetes_t2' || k === 'eating'; }));
};

async function loadClientHealth(email) {
  try {
    const snap = await getDoc(doc(db, 'health', email));
    clientHealth = normalizeHealth(snap.exists() ? snap.data() : null);
  } catch (error) {
    clientHealth = blankHealth();
  }
  return clientHealth;
}

function renderHealthChips() {
  const box = document.getElementById('ob-health-chips');
  if (!box) return;
  box.innerHTML = '';

  const femaleClient = ((obGender && obGender.value) || '') === 'female';

  // ولو كان مختار حاجة نسائية وغيّر نوعه، بنشيلها من اختياراته
  if (!femaleClient) {
    obConditions = obConditions.filter(function (k) {
      return FEMALE_ONLY_CONDITIONS.indexOf(k) === -1;
    });
  }

  CONDITION_ORDER.forEach(function (key) {
    const item = HEALTH_CONDITIONS[key];
    if (!item) return;
    // تكيّس المبايض حالة نسائية — مالهاش لازمة في قايمة راجل
    if (FEMALE_ONLY_CONDITIONS.indexOf(key) !== -1 && !femaleClient) return;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'health-chip' + (obConditions.indexOf(key) !== -1 ? ' active' : '');
    chip.dataset.key = key;

    const icon = document.createElement('span');
    icon.className = 'hc-icon';
    icon.appendChild(healthIconEl(Object.assign({ key: key }, item), 'ui-icon', true));
    chip.appendChild(icon);

    const label = document.createElement('span');
    /* أسماء قصيرة زي التصميم — الاسم الكامل بيفضل عند المدرب */
    const short = t('obc_c_' + key);
    label.textContent = short && short !== 'obc_c_' + key ? short : (item[lang] || item.ar);
    chip.appendChild(label);

    chip.addEventListener('click', function () {
      const pos = obConditions.indexOf(key);
      if (pos === -1) obConditions.push(key);
      else obConditions.splice(pos, 1);
      renderHealthChips();
      updateObProgress();
    });

    box.appendChild(chip);
  });

  applyOnbGrid(box, box.children.length);
}

function renderPregnancyBox() {
  const toggle = document.getElementById('ob-preg-toggle');
  const post = document.getElementById('ob-postpartum-toggle');
  const weekBox = document.getElementById('ob-preg-week-box');
  const box = document.getElementById('ob-preg-box');
  if (!toggle || !post || !weekBox || !box) return;

  /*
   * الحمل بيظهر لما النوع يكون أنثى أو لسه مختارش — مش منطقي
   * نسأل راجل عن أسبوع الحمل
   */
  const gender = (obGender && obGender.value) || '';
  const femaleOnly = gender === 'female';
  box.classList.toggle('hidden', !femaleOnly);
  if (!femaleOnly) { obPregnant = false; obPostpartum = false; }

  toggle.classList.toggle('active', obPregnant);
  post.classList.toggle('active', obPostpartum);
  weekBox.classList.toggle('hidden', !obPregnant);

  renderCycleBox();

  const tri = document.getElementById('ob-preg-tri');
  const weekInput = document.getElementById('ob-preg-week');
  if (tri && weekInput) {
    const key = trimesterOf(weekInput.value);
    tri.textContent = key ? t('preg_' + key) : '';
    tri.classList.toggle('hidden', !key);
  }
}

function wireHealthStep() {
  const toggle = document.getElementById('ob-preg-toggle');
  const post = document.getElementById('ob-postpartum-toggle');
  const weekInput = document.getElementById('ob-preg-week');
  if (!toggle || !post || !weekInput) return;

  toggle.addEventListener('click', function () {
    obPregnant = !obPregnant;
    if (obPregnant) obPostpartum = false;
    renderPregnancyBox();
    updateObProgress();
  });
  post.addEventListener('click', function () {
    obPostpartum = !obPostpartum;
    if (obPostpartum) obPregnant = false;
    renderPregnancyBox();
    updateObProgress();
  });
  weekInput.addEventListener('input', renderPregnancyBox);
  if (obGender) obGender.addEventListener('change', renderPregnancyBox);
}

/* features/intake.js */
runIntake8();

/* ---------- شاشة البيانات: متابعة الدورة ---------- */

let obCycleTrack = false;

function renderCycleBox() {
  const box = document.getElementById('ob-cycle-box');
  const toggle = document.getElementById('ob-cycle-toggle');
  const fields = document.getElementById('ob-cycle-fields');
  if (!box || !toggle || !fields) return;

  /* بتظهر للإناث بس، وبتختفي لو حامل */
  const gender = (obGender && obGender.value) || '';
  const hide = gender !== 'female' || obPregnant;
  box.classList.toggle('hidden', hide);
  if (hide) obCycleTrack = false;

  toggle.classList.toggle('active', obCycleTrack);
  fields.classList.toggle('hidden', !obCycleTrack);

  const now = document.getElementById('ob-cycle-now');
  const last = document.getElementById('ob-cycle-last');
  const len = document.getElementById('ob-cycle-len');
  if (now && last && len) {
    const day = cycleDayOf({ track: obCycleTrack, lastPeriod: last.value, length: Number(len.value) || 28 });
    const key = cyclePhaseOf(day);
    if (day && CYCLE_PHASES[key]) {
      now.innerHTML = '';
      now.appendChild(healthIconEl({ key: key }));
      now.appendChild(document.createTextNode(' '
        + (CYCLE_PHASES[key][lang] || CYCLE_PHASES[key].ar)
        + ' · ' + fill('cycle_day_of', { n: day })));
      now.classList.remove('hidden');
    } else {
      now.classList.add('hidden');
    }
  }
}

function wireCycleStep() {
  const toggle = document.getElementById('ob-cycle-toggle');
  const last = document.getElementById('ob-cycle-last');
  const len = document.getElementById('ob-cycle-len');
  if (!toggle || !last || !len) return;
  toggle.addEventListener('click', function () {
    obCycleTrack = !obCycleTrack;
    renderCycleBox();
  });
  last.addEventListener('input', renderCycleBox);
  len.addEventListener('input', renderCycleBox);
}

/* features/intake.js */
runIntake9();

(function () {
  const none = document.getElementById('ob-health-none');
  if (none) none.addEventListener('click', function () {
    obConditions = [];
    obPregnant = false;
    obPostpartum = false;
    renderHealthChips();
    renderPregnancyBox();
    updateObProgress();
  });
})();

function clearanceCard(row) {
  const item = document.createElement('li');
  const status = (row.health && row.health.clearance && row.health.clearance.status) || 'none';
  const pending = clearanceIsPending(row);
  item.className = 'clr-card' + (pending ? ' pending' : (' done ' + ((CLEARANCE_STATES[status] || {}).tone || '')));

  const head = document.createElement('div');
  head.className = 'clr-head';
  const name = document.createElement('div');
  name.className = 'clr-name';
  name.textContent = row.clientName || row.clientEmail;
  head.appendChild(name);

  const pill = document.createElement('span');
  pill.className = 'clr-pill ' + (pending ? 'pending' : ((CLEARANCE_STATES[status] || {}).tone || ''));
  pill.textContent = pending ? t('clr_state_pending') : t('clr_state_' + status);
  head.appendChild(pill);
  item.appendChild(head);

  /* الحالة قدام الطبيب وهو بيقرر */
  const items = activeHealthItems(row.health);
  if (items.length) {
    const conds = document.createElement('div');
    conds.className = 'clr-conds';
    items.forEach(function (h) {
      const chip = document.createElement('span');
      chip.className = 'ch-pill';
      let label = healthName(h);
      if (h.key === 'pregnancy' && h.week) label += ' · ' + fill('preg_week_of', { n: h.week });
      chip.appendChild(healthIconEl(h));
      chip.appendChild(document.createTextNode(' ' + label));
      conds.appendChild(chip);
    });
    item.appendChild(conds);
  }

  if (row.health && row.health.note) {
    const note = document.createElement('div');
    note.className = 'clr-note';
    note.textContent = t('clr_client_note') + ': ' + row.health.note;
    item.appendChild(note);
  }

  const meta = document.createElement('div');
  meta.className = 'clr-meta';
  meta.textContent = (row.fromProvider ? (t('clr_from') + ': ' + row.fromProvider + ' · ') : '')
    + String(row.createdAt || '').slice(0, 10);
  item.appendChild(meta);

  /* شيت الاحتياطات — الطبيب يشوف نفس اللي المدرب شايفه */
  const seeBtn = document.createElement('button');
  seeBtn.type = 'button';
  seeBtn.className = 'prov-profile-btn';
  seeBtn.textContent = t('coach_health_open');
  seeBtn.addEventListener('click', function () {
    const keep = clientHealth;
    clientHealth = row.health;
    renderSafetySheet();
    clientHealth = keep;
    safetySheet.classList.remove('hidden');
    document.body.classList.add('focus-open');
  });
  item.appendChild(seeBtn);

  if (!pending) {
    const decided = document.createElement('div');
    decided.className = 'clr-decided';
    const by = (row.health && row.health.clearance && row.health.clearance.by) || '';
    const when = (row.health && row.health.clearance && row.health.clearance.at) || '';
    const docNote = (row.health && row.health.clearance && row.health.clearance.note) || '';
    decided.textContent = [by && (t('clr_by') + ': ' + by), when, docNote].filter(Boolean).join(' · ');
    item.appendChild(decided);
    return item;
  }

  /* لوحة القرار */
  const box = document.createElement('div');
  box.className = 'clr-decide';

  const noteInput = document.createElement('textarea');
  noteInput.rows = 2;
  noteInput.placeholder = t('clr_note_ph');
  box.appendChild(noteInput);

  const rowMsg = document.createElement('p');
  rowMsg.className = 'message';

  const buttons = document.createElement('div');
  buttons.className = 'clr-actions';
  [
    { key: 'cleared',    cls: 'ok' },
    { key: 'restricted', cls: 'warn' },
    { key: 'denied',     cls: 'bad' }
  ].forEach(function (choice) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'clr-btn ' + choice.cls;
    btn.textContent = t('clr_btn_' + choice.key);
    btn.addEventListener('click', async function () {
      /* الرفض أو الموافقة بشروط من غير سبب مكتوب مالهاش معنى للمدرب */
      if (choice.key !== 'cleared' && !noteInput.value.trim()) {
        rowMsg.textContent = t('clr_need_note');
        noteInput.focus();
        return;
      }
      await decideClearance(row, choice.key, noteInput.value.trim(), rowMsg);
    });
    buttons.appendChild(btn);
  });

  box.appendChild(buttons);
  box.appendChild(rowMsg);
  item.appendChild(box);
  return item;
}

let obSource = '';

function renderSourceRow() {
  const row = document.getElementById('ob-source-row');
  const other = document.getElementById('ob-source-other');
  if (!row) return;
  row.innerHTML = '';
  SOURCE_KEYS.forEach(function (key) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'onb-tile' + (obSource === key ? ' active' : '');
    chip.setAttribute('data-key', key);
    /* صديق / النادي / شيء آخر صور آدم، والباقي شعارات رسمية */
    if (['friend', 'gym', 'other'].indexOf(key) !== -1) chip.insertAdjacentHTML('beforeend', onbTag('src-' + key));
    else chip.appendChild(brandIconEl(key));
    const label = document.createElement('span');
    label.className = 'onb-name';
    const short = t('obc_src_' + key);
    label.textContent = short !== 'obc_src_' + key ? short : sourceName(key);
    chip.appendChild(label);
    chip.addEventListener('click', function () {
      obSource = (obSource === key) ? '' : key;
      renderSourceRow();
      updateObProgress();
    });
    row.appendChild(chip);
  });
  applyOnbGrid(row, SOURCE_KEYS.length);
  if (other) other.classList.toggle('hidden', obSource !== 'other');
}

let obReferrer = '';
let refChosen = null;

/* المتخصص اللي اترشّح قبل كده: بنجيب كارت واحد بالـid بدل ما نحمّل الكل */
async function loadReferrerChosen(email) {
  if (!email) { refChosen = null; return; }
  try {
    const snap = await getDoc(doc(db, 'providerPublic', email));
    refChosen = snap.exists() ? Object.assign({ email: snap.id }, snap.data()) : { email: email, name: email };
  } catch (error) {
    refChosen = { email: email, name: email };
  }
}

function renderReferrerRow() {
  const row = document.getElementById('ob-ref-row');
  const picked = document.getElementById('ob-ref-picked');
  const search = document.getElementById('ob-ref-search');
  if (!row || !picked) return;

  const term = ((search && search.value) || '').trim();
  row.innerHTML = '';

  const matches = term.length < 2 ? [] : refProviders;

  /* الأسماء الأولى بتتكرر (محمد / محمد) — لو اتكرر الاسم المختصر بنضيف
     الجزء التاني عشان الاختيار يبان مين مين */
  const baseLabels = matches.map(function (p) { return providerShortName(p); });
  const labelCount = {};
  baseLabels.forEach(function (l) { labelCount[l] = (labelCount[l] || 0) + 1; });

  matches.forEach(function (provider, idx) {
    const pick = document.createElement('button');
    pick.type = 'button';
    pick.className = 'avatar-pick ref-pick' + (obReferrer === provider.email ? ' selected' : '');
    pick.appendChild(providerAvatar(provider));
    const name = document.createElement('span');
    name.className = 'ap-name';
    let label = baseLabels[idx];
    if (labelCount[label] > 1) {
      const parts = nameParts(provider && provider.name);
      label = parts.slice(0, 2).join(' ') || label;
    }
    name.textContent = label;
    pick.appendChild(name);
    pick.addEventListener('click', function () {
      const key = provider.email || provider.id || '';
      obReferrer = (obReferrer === key) ? '' : key;
      refChosen = obReferrer ? provider : null;
      renderReferrerRow();
    });
    row.appendChild(pick);
  });

  const chosen = refProviders.filter(function (p) { return p.email === obReferrer; })[0]
    || (refChosen && refChosen.email === obReferrer ? refChosen : null);
  picked.classList.toggle('hidden', !chosen);
  picked.textContent = chosen ? fill('ob_ref_picked', { name: chosen.name || chosen.email }) : '';
}

/* features/intake.js */
runIntake10();


/* ---------- شاشة المدرب: كارت الحالة والبوابة الطبية ---------- */

let coachHealth = null;

/*
 * المدرب لازم يشوف ظروف العميل قبل ما يكتب البرنامج: بيتمرن كام يوم،
 * بياكل كام وجبة، ونومه شكله إيه. من غير السطر ده الإجابات بتتسجّل
 * في الداتابيز ومحدش بيقراها
 */
let coachBasicsData = null;

/* features/coach-card.js */
runCoachCard1();

document.getElementById('ch-open-btn').addEventListener('click', function () {
  /* نفس شيت العميل بالظبط — بس بالبيانات اللي المدرب فاتحها */
  const keep = clientHealth;
  clientHealth = coachHealth;
  renderSafetySheet();
  clientHealth = keep;
  safetySheet.classList.remove('hidden');
  document.body.classList.add('focus-open');
});

/* features/coach-card.js */
runCoachCard2();

/* ============================ التقييمات والريفيوهات ============================ */

let allProviderReviews = [];

async function fetchAllProviderReviews() {
  try {
    const me = String((auth.currentUser && auth.currentUser.email) || '').toLowerCase();
    allProviderReviews = await loadReviews(db, me, isFullAdminAccount());
  } catch (error) {
    allProviderReviews = [];
  }
}
let paymentSettings = null;

async function fetchPaymentSettings() {
  try {
    const settingsDoc = await getDoc(doc(db, 'settings', 'payment'));
    paymentSettings = settingsDoc.exists() ? settingsDoc.data() : null;
  } catch (error) {
    paymentSettings = null;
  }
  return paymentSettings;
}

/* بيانات البنك في مستند منفصل مقروء للمالك بس */
let paymentPrivateSettings = null;
/* لو القراءة فشلت (صلاحية أو شبكة) مش بنعتبر إن مفيش بيانات —
   عشان الحفظ مايمسحش اللي محفوظ. */
let paymentPrivateOk = false;
async function fetchPaymentPrivate() {
  try {
    const docSnap = await getDoc(doc(db, 'settings', 'paymentPrivate'));
    paymentPrivateSettings = docSnap.exists() ? docSnap.data() : null;
    paymentPrivateOk = true;
  } catch (error) {
    paymentPrivateSettings = null;
    paymentPrivateOk = false;
  }
  return paymentPrivateSettings;
}

/* features/chat.js */
runChat1();

var chatThread = null;          /* المحادثة المفتوحة دلوقتي */
var chatThreadUnsub = null;     /* متابعة مستند المحادثة (عشان علامة «اتقرت») */
var chatThreadMeta = {};
var chatLastMessages = [];
const chatPhotoCache = {};

function stopChatListener() {
  if (chatUnsub) {
    try { chatUnsub(); } catch (error) { /* تجاهل */ }
    chatUnsub = null;
  }
  if (chatThreadUnsub) {
    try { chatThreadUnsub(); } catch (error) { /* تجاهل */ }
    chatThreadUnsub = null;
  }
}

function renderChatMessages(messages) {
  chatLastMessages = messages;
  if (chatIsBlocked(chatThread)) messages = messages.filter(function (m) { return chatIsMine(m); });
  const box = chatMessagesList;
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  box.innerHTML = '';

  if (!messages.length) {
    const empty = document.createElement('p');
    empty.className = 'chat-empty-note';
    empty.textContent = t('chat_empty_note');
    const art = document.createElement('div');
    art.className = 'empty-art';
    box.appendChild(art);
    adamFigure(art, 'phone');
    box.appendChild(empty);
    return;
  }

  const isGroup = !!(chatThread && chatThread.kind === 'team');
  const otherRead = chatOtherReadAt();
  let lastDay = '';
  let prevWho = '';

  messages.forEach(function (msg) {
    const day = String(msg.createdAt || '').slice(0, 10);
    if (day && day !== lastDay) {
      const sep = document.createElement('div');
      sep.className = 'wa-day';
      const pill = document.createElement('span');
      pill.textContent = chatDayLabel(msg.createdAt);
      sep.appendChild(pill);
      box.appendChild(sep);
      lastDay = day;
      prevWho = '';
    }

    const mine = chatIsMine(msg);
    const who = msg.sender + ':' + (msg.senderEmail || '');
    const cont = who === prevWho;
    prevWho = who;

    const row = document.createElement('div');
    row.className = 'chat-bubble-row ' + (mine ? 'mine' : 'theirs') + (msg.sender === 'ai' ? ' ai' : '') + (cont ? ' cont' : '');

    const bubble = document.createElement('div');
    if (!mine && isGroup && !cont) {
      const senderLabel = document.createElement('div');
      senderLabel.className = 'chat-bubble-sender';
      const nm = chatSenderName(msg);
      senderLabel.textContent = nm;
      senderLabel.style.color = msg.sender === 'ai' ? '' : 'hsl(' + chatHue(nm) + ' 70% 68%)';
      bubble.appendChild(senderLabel);
    }

    if (msg.sticker && typeof stickerSvg === 'function') {
      bubble.className = 'chat-sticker';
      const art = document.createElement('div');
      art.className = 'chat-sticker-art';
      art.innerHTML = stickerSvg(msg.sticker, lang);
      bubble.appendChild(art);
    } else {
      bubble.className = 'chat-bubble';
      if (msg.text) {
        const text = document.createElement('span');
        text.className = 'chat-text';
        text.textContent = msg.text;
        /* رسالة إيموجي بس (من غير كلام) بتتعرض كبيرة زي واتساب */
        if (/^(\p{Extended_Pictographic}|\p{Emoji_Component}|‍|️|\s){1,8}$/u.test(msg.text) && !/[0-9#*]/.test(msg.text)) {
          bubble.classList.add('emoji-only');
        }
        bubble.appendChild(text);
      }
      if (Array.isArray(msg.files) && msg.files.length) {
        bubble.classList.add('has-files');
        bubble.appendChild(driveFilesBox(msg.files));
      }
    }

    const meta = document.createElement('span');
    meta.className = 'chat-meta';
    meta.appendChild(document.createTextNode(chatTime(msg.createdAt)));
    if (mine) {
      const tick = document.createElement('span');
      const read = otherRead && otherRead >= String(msg.createdAt || '');
      tick.className = 'chat-tick' + (read ? ' read' : '');
      tick.innerHTML = read ? CHAT_TICK_TWO : CHAT_TICK_ONE;
      meta.appendChild(tick);
    }
    bubble.appendChild(meta);
    row.appendChild(bubble);
    box.appendChild(row);
  });

  const last = messages[messages.length - 1];
  if (nearBottom || !box.dataset.painted || (last && chatIsMine(last))) {
    box.scrollTop = box.scrollHeight;
  }
  box.dataset.painted = '1';
}

function startChatListener(th) {
  stopChatListener();
  if (!th) return;
  const opened = th;
  try {
    chatUnsub = onSnapshot(query(chatMsgsRef(th), orderBy('createdAt'), limitToLast(CHAT_PAGE)), function (snapshot) {
      if (chatThread !== opened) return;
      const messages = snapshot.docs.map(function (item) { return item.data(); })
        .sort(function (a, b) { return String(a.createdAt || '').localeCompare(String(b.createdAt || '')); });
      renderChatMessages(messages);
      if (messages.length && !chatScreen.classList.contains('hidden')) chatMarkRead(th);
    });
    chatThreadUnsub = onSnapshot(chatThreadRef(th), function (snap) {
      if (chatThread !== opened) return;
      const data = (snap && snap.exists && snap.exists()) ? snap.data() : {};
      const mineKey = chatReadKey(chatMe());
      const localSeen = chatThreadMeta[mineKey];
      chatThreadMeta = data || {};
      if (localSeen && !chatThreadMeta[mineKey]) chatThreadMeta[mineKey] = localSeen;
      if (chatLastMessages.length) renderChatMessages(chatLastMessages);
      onThreadCall(opened, data, document.getElementById('chat-title-text').textContent);
    }, function () { /* المحادثة لسه ماتعملتش — عادي */ });
  } catch (error) {
    chatUnsub = null;
  }
}

function openChat(th, returnScreen) {
  chatThread = th;
  currentChatEmail = th.clientEmail;
  chatReturnScreen = returnScreen || null;
  chatThreadMeta = {};
  chatLastMessages = [];
  chatMessage.textContent = '';
  /* مسودة جاية من شاشة تانية (قائمة المشتريات): تتحط في الخانة والعميل يبعتها بإيده */
  chatInput.value = window.__adamChatDraft || '';
  window.__adamChatDraft = '';
  chatPanelShow(false);
  chatMessagesList.innerHTML = '';
  delete chatMessagesList.dataset.painted;
  chatPaintHead();
  showScreen(chatScreen);
  startChatListener(th);
  /* الصورة بتيجي بعدين لو مش متخزنة — مانستناهاش عشان الشات يفتح على طول */
  if (th.kind === 'dm' && !th.photo) {
    const other = chatViewerIsCoach() ? th.clientEmail : th.providerEmail;
    chatPhotoOf(other, !chatViewerIsCoach()).then(function (photo) {
      if (photo && chatThread === th) { th.photo = photo; chatPaintHead(); }
    });
  }
}

let aiReplyPending = false;
/*
 * الرسايل اللي العميل بعتها والمساعد لسه بيرد على اللي قبلها.
 * من غير الطابور ده كانت بتتلغي في سكوت: العميل يبعت رسالتين ورا
 * بعض، يرد على الأولى وميردش على التانية خالص — وده كان شكله
 * إن المساعد "بيرد مرة وبعدين بيقف"
 */
let aiQueue = [];

async function runAiQueue() {
  if (aiReplyPending || !aiQueue.length) return;
  aiReplyPending = true;
  aiTyping(true);

  const batch = aiQueue.join('\n');
  aiQueue = [];
  const conf = welcomeSettings;

  try {
    const user = auth.currentUser;
    const idToken = user ? await user.getIdToken() : '';
    if (!idToken) { aiFailed('not signed in'); return; }

    const res = await fetch(conf.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'ai_chat',
        idToken: idToken,
        clientEmail: currentChatEmail,
        text: batch,
        lang: lang,
        context: aiClientContext()
      })
    });
    const data = await res.json().catch(function () { return null; });

    if (!data || !data.ok || !data.reply) {
      // السبب بييجي من السيرفر نفسه — بنطبعه زي ما هو عشان يبان
      aiFailed((data && data.error) || ('http ' + res.status), data && data.build);
      return;
    }

    await addDoc(collection(db, 'chats', currentChatEmail, 'messages'), {
      sender: 'ai',
      text: data.reply,
      createdAt: new Date().toISOString()
    });
    await setDoc(doc(db, 'chats', currentChatEmail), {
      clientEmail: currentChatEmail,
      lastMessage: data.reply,
      lastMessageAt: new Date().toISOString(),
      lastSender: 'ai'
    }, { merge: true });
  } catch (error) {
    aiFailed(error && error.message ? error.message : 'network');
  } finally {
    aiReplyPending = false;
    aiTyping(false);
    // لو العميل بعت تاني وإحنا بنرد، نرد على اللي اتجمّع
    if (aiQueue.length) runAiQueue();
  }
}

/* features/chat.js */
runChat2();

/* features/subscriptions.js */
runSubscriptions1();

/*
 * الرقم على زر لوحة التحكم = رسائل التواصل الجديدة + طلبات الانضمام
 * التي لم يُبتّ فيها بعد
 */
var leadsPendingCount = 0;

/* features/subscriptions.js */
runSubscriptions2();

async function refreshLeadsBadge() {
  if (!adminLeadsBadge) return;
  adminLeadsBadge.classList.add('hidden');
  adminLeadsBadge.textContent = '';
  try {
    const snapshot = await getDocs(collection(db, 'leads'));
    let pending = 0;
    snapshot.forEach(function (item) {
      const data = item.data() || {};
      if (!data.contacted && !data.accepted) pending++;
    });
    leadsPendingCount = pending;
    paintAdminBadge();
  } catch (error) {
    // مش مشكلة لو فشل العداد — اللوحة نفسها بتعرض الرسايل عادي
  }
}

/* ============================================================
   الرسالة الترحيبية التلقائية
   العميل اللي بيسيب إيميله في صفحة التعريف بيوصله شرح كامل عن
   البرنامج فورًا — قبل ما ترد عليه إنت بساعات
   ============================================================ */

let welcomeSettings = null;

/*
 * الإعدادات اتقسمت مستندين:
 *  • settings/public  — الرابط وتشغيل/إيقاف الترحيب والمساعد. مفيهوش
 *    أي سر، وبيتقرا من غير تسجيل دخول — وده لازم، لأن زائر الصفحة
 *    الرئيسية اللي بيسيب إيميله مش مسجّل أصلًا. قبل كده كان بيتقرا
 *    من مستند فيه كلمة السر ومقفول على المسجّلين، فالترحيب مكانش
 *    بيتبعت للزائر خالص.
 *  • settings/welcome — كلمة السر. الإدارة بس بتقراها.
 */
/*
 * الإعدادات كانت كلها في settings/welcome، واتقسمت لما قفلنا كلمة
 * السر: العام راح لـ settings/public. المستند الجديد ده مش بيتعمل
 * لوحده — فأي حساب رفع النسخة الجديدة من غير ما يفتح لوحة التحكم
 * ويحفظ، كان بيلاقي الإعدادات فاضية والمساعد الذكي واقف في سكوت.
 * عشان كده بنرجع للمستند القديم لو الجديد لسه مش موجود، ولوحة
 * التحكم بتنقل البيانات لوحدها أول ما تتفتح
 */
async function fetchWelcomeSettings() {
  welcomeSettings = null;
  try {
    const snap = await getDoc(doc(db, 'settings', 'public'));
    if (snap.exists() && snap.data().url) welcomeSettings = snap.data();
  } catch (error) {
    welcomeSettings = null;
  }
  if (welcomeSettings) return welcomeSettings;

  // الرجوع للمستند القديم — الإدارة بس هي اللي القواعد بتسمحلها تقراه
  try {
    const legacy = await getDoc(doc(db, 'settings', 'welcome'));
    if (legacy.exists() && legacy.data().url) welcomeSettings = legacy.data();
  } catch (error) {
    /* العميل العادي مالوش حق يقراه — طبيعي */
  }
  return welcomeSettings;
}

document.getElementById('save-welcome-btn').addEventListener('click', async function () {
  const message = document.getElementById('welcome-mail-message');
  message.textContent = t('saving');
  try {
    const publicPart = {
      url: document.getElementById('settings-welcome-url').value.trim(),
      enabled: document.getElementById('settings-welcome-on').checked,
      aiEnabled: document.getElementById('settings-ai-on').checked,
      foodAiEnabled: document.getElementById('settings-foodai-on').checked,
      pushEnabled: document.getElementById('settings-push-on').checked,
      // المفتاح العام بتاع Web Push — مش سر، بيتقرا من متصفح كل عميل
      vapidKey: document.getElementById('settings-vapid').value.trim()
    };
    // السر لوحده في مستند مقفول — مابيوصلش لمتصفح أي عميل
    const secretPart = {
      secret: document.getElementById('settings-welcome-secret').value.trim()
    };
    await setDoc(doc(db, 'settings', 'public'), publicPart, { merge: true });
    await setDoc(doc(db, 'settings', 'welcome'), secretPart, { merge: true });
    welcomeSettings = publicPart;
    setStatusMessage(message, t('saved'), 'success');
  } catch (error) {
    message.textContent = problemText(error);
  }
});

/* features/subscriptions.js */
runSubscriptions3();

/* features/medical-team.js */
runMedicalTeam1();

window.__adamOpenAnatomy = function () { libraryContext = 'coach'; openAnatomyViewer(); };

/* features/medical-team.js */
runMedicalTeam2();

/* ============================ اختيار الفريق ============================ */

let teamProviders = [];

let teamEditEmail = '';
let teamEditMode = 'onboarding';

async function loadTeamPicker(prefillTeam) {
  teamList.innerHTML = '';
  teamMessage.textContent = t('loading');
  selectedTeam = Object.assign({}, prefillTeam || {});
  // الفريق زي ما كان قبل التعديل — عشان نبلّغ المتخصص الجديد بس
  teamBeforeEdit = Object.assign({}, prefillTeam || {});

  try {
    const snapshot = await getDocsCached('providers');
    teamProviders = snapshot.docs.map(providerFromDoc).filter(function (p) { return !hideTestProviderFromMe(p); });

    await fetchAllProviderReviews();

    if (!teamProviders.length) {
      teamMessage.textContent = t('no_providers_yet');
      return;
    }
    teamMessage.textContent = '';
    renderTeamPicker();
  } catch (error) {
    teamMessage.textContent = problemText(error);
  }
}

/* features/medical-team.js */
runMedicalTeam3();

/* شاشات التصميم داخل ADAM+ (features/dc-views.js) بتفتح شاشات البرنامج من هنا */
window.ADAM_OPEN_NOTIF = () => openNotifScreen();
window.ADAM_OPEN_COMPLAINTS = () => openComplaintsScreen();
window.ADAM_OPEN_ACCOUNT = () => {
  const b = document.getElementById('client-account-open');
  if (b && !b.classList.contains('hidden')) { showScreen(document.getElementById('client-account-screen')); return; }
  showScreen(clientProfileScreen);
};
window.ADAM_OPEN_PLATE = () => {
  showScreen(clientScreen);
  if (ctabNutrition) ctabNutrition.click();
  setTimeout(() => { const b = document.querySelector('#apl-client-card .apl-take'); if (b) b.click(); }, 600);
};
window.__adamPartName = (p) => bodyPartName(p);
/* شاشة 228: تقرير الأسبوع بيتحفظ مع «تقارير المتابعة» ويشوفه المدرب */
window.__adamAddWeekly = async (entry) => {
  if (!clientEmail) throw new Error('no-account');
  const snap = await getDoc(doc(db, 'checkins', clientEmail));
  const list = snap.exists() && Array.isArray(snap.data().entries) ? snap.data().entries : [];
  list.push(entry);
  await setDoc(doc(db, 'checkins', clientEmail), { entries: keepNewestEntries(list, 600) }, { merge: true });
};
/* شاشة 257: تمارين خطة المدرب والتأهيل */
window.__adamMyExercises = () => {
  const out = [];
  const add = (e, from) => { const name = e && (lang === 'en' ? (e.name_en || e.name) : (e.name || e.name_en)); if (name && !out.some((x) => x.name === name)) out.push({ id: e.libId || e.lib || '', name: name, from: from }); };
  (clientWeek || []).forEach((day) => { if (!day || day.own) return; SECTION_KEYS.forEach((k) => ((day.sections && day.sections[k]) || []).forEach((e) => add(e, 'coach'))); });
  ((clientRehab && clientRehab.phases) || []).forEach((ph) => (ph.exercises || []).forEach((e) => add(e, 'physio')));
  return out;
};
window.ADAM_OPEN_PRIVACY = () => { window.open('privacy.html', '_blank', 'noopener'); };
window.__adamScopes = () => (currentProviderEmail ? approvedScopes() : []);
window.__adamHasRehab = () => rehabHasContent(clientRehab);
window.__adamHasDoctor = () => { const t = (clientRecord && clientRecord.team) || {}; return !!(t.doctor || t.ortho || t.sports_medicine); };
window.__adamDayInfo = () => {
  const day = clientWeek && clientWeek[todayIndex];
  const list = day && day.sections ? SECTION_KEYS.reduce((a, k) => a.concat(day.sections[k] || []), []) : [];
  const first = day && day.sessions && day.sessions[0];
  return { title: (first && first.title) || '', count: list.length, sets: day && day.sections ? daySetCount(day) : 0, weight: (clientRecord && clientRecord.weight) || '' };
};

/* قسم الحمل (features/pregnancy.js) يفتح اختيار الفريق لاختيار طبيب النساء والولادة */
window.__adamCanTeam = () => !!clientEmail;
window.__adamOpenTeam = () => openTeamEditor();

async function openTeamEditor() {
  teamEditEmail = clientEmail;
  teamEditMode = 'edit';
  teamSaveBtn.textContent = t('team_save_edit');
  teamSkipBtn.classList.add('hidden');
  teamBackBtn.classList.remove('hidden');
  showScreen(teamScreen);
  let existingTeam = {};
  try {
    const clientDoc = await getDoc(doc(db, 'clients', clientEmail));
    existingTeam = (clientDoc.exists() && clientDoc.data().team) ? clientDoc.data().team : {};
  } catch (error) {
    existingTeam = {};
  }
  loadTeamPicker(existingTeam);
}

function resetInjuryForm() {
  /* الشاشة الجديدة بتشيل عناصر النموذج القديم، فبنخرج بدري */
  if (!injuryDesc || !injuryDesc.isConnected) return;
  selectedInjuryParts = [];
  injuryDesc.value = '';
  injuryScanImage = '';
  injuryScan.value = '';
  injuryScanPreview.removeAttribute('src');
  injuryScanBox.classList.add('hidden');
  injuryScanLabel.textContent = t('choose_scan');
  injuryMessage.textContent = '';
  refreshHotspots();
}

injuryScan.addEventListener('change', async function () {
  const file = injuryScan.files[0];
  if (!file) return;

  if (file.size > MAX_SOURCE_BYTES) {
    injuryMessage.textContent = t('image_too_big');
    injuryScan.value = '';
    return;
  }

  injuryMessage.textContent = t('preparing_image');
  try {
    injuryScanImage = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
    injuryScanPreview.src = injuryScanImage;
    injuryScanBox.classList.remove('hidden');
    injuryScanLabel.textContent = t('image_chosen');
    injuryMessage.textContent = '';
  } catch (error) {
    injuryMessage.textContent = t('image_failed');
  }
});

document.getElementById('injury-scan-remove').addEventListener('click', function () {
  injuryScanImage = '';
  injuryScan.value = '';
  injuryScanPreview.removeAttribute('src');
  injuryScanBox.classList.add('hidden');
  injuryScanLabel.textContent = t('choose_scan');
});

/* features/medical-team.js */
runMedicalTeam4();

/* الباب الوحيد للشاشة: القديمة متترسمش أصلاً */
function openInjuryScreen(ctx) {
  injurySquadCtx = ctx || null;
  /* المسار الجديد مابيرفعش أشعة ولا مرفقات — نضمن إن بلاغ قديم في نفس الجلسة
     مش هينقل صورته لبلاغ جديد */
  injuryScanImage = '';
  if (injuryFilesPicker) injuryFilesPicker.reset();
  injuryMapHideLegacy();
  injuryMapSkeleton(true);
  showScreen(injuryScreen);
  resetInjuryForm();
  ensureRegionLabels();
  injuryHistoryBlockRender();
}

function injuryMapBack() {
  const backToSquad = !!injurySquadCtx;
  injurySquadCtx = null;
  showScreen(backToSquad ? sqScreen() : clientScreen);
}

/* بلاغ إصابة من جوه فريق (سكواد): بيوصل للمدرب الرئيسي والجهاز الفني للفريق كمان */
let injurySquadCtx = null;

/* features/medical-team.js */
runMedicalTeam5();

document.getElementById('injury-back-btn').addEventListener('click', function () {
  const backToSquad = !!injurySquadCtx;
  injurySquadCtx = null;
  showScreen(backToSquad ? sqScreen() : clientScreen);
});


/* المواعيد المتاحة للحجز عند المتخصصين — في features/slots.js */
initSlots({ dropReadCache, setDoc, addDoc, updateDoc, deleteDoc, db, t, fill, setStatusMessage, clientsScreen, bookingsScreen, problemText, showScreen, loadClients, iconSvg, safeMapUrl, classInfoRow, classBookingBlocked, sessionTypesForSpecialty, sessionTypeName, bookingStatusName, fetchClientBookings, loadProviderBookings, notify, getLang: function () { return lang; }, getCurrentProviderEmail: function () { return currentProviderEmail; }, getCurrentProviderSpecialty: function () { return currentProviderSpecialty; }, getCurrentProviderSpecialties: function () { return currentProviderSpecialties; }, getCurrentProviderData: function () { return currentProviderData; }, getClientEmail: function () { return clientEmail; }, getClientName: function () { return clientName; } });

/* فريق العميل والتقييمات — في features/team-ratings.js */
initTeamRatings({ setDoc, db, t, fill, setStatusMessage, clientScreen, providerBioText, teamViewScreen, teamViewList, setSpecialtyLabel, problemText, showScreen, fetchAllProviderReviews, ratingStatsFor, starsDisplayMarkup, openChatDm, sessionTypesForSpecialty, sessionTypeName, notify, providerWorkEl, getLang: function () { return lang; }, getClientEmail: function () { return clientEmail; }, getClientName: function () { return clientName; }, getAllProviderReviews: function () { return allProviderReviews; } });

/* features/medical-team.js */
runMedicalTeam6();
const calcMessage = document.getElementById('calc-message');

/* features/medical-team.js */
runMedicalTeam7();

const bmrActivitySelect = document.getElementById('bmr-activity');
const macroGoalSelect = document.getElementById('macro-goal');
const MACRO_GOALS = [
  { value: 'maintenance', key: 'goal_maintenance', factor: 1 },
  { value: 'cutting', key: 'goal_cutting', factor: 0.85 },
  { value: 'aggressive_cut', key: 'goal_aggressive_cut', factor: 0.75 },
  { value: 'bulking', key: 'goal_bulking', factor: 1.1 },
  { value: 'aggressive_bulk', key: 'goal_aggressive_bulk', factor: 1.2 }
];

function openCalculators(returnScreen) {
  calcReturnScreen = returnScreen;
  fillCalcSelects();
  showScreen(calculatorsScreen);
  showCalcTab('bmi');
}

/* features/medical-team.js */
runMedicalTeam8();

/* features/calculators.js */
runCalculators1();
const ibWeightInput = document.getElementById('ib-weight');
const ibBodyfatInput = document.getElementById('ib-bodyfat');
const ibMuscleInput = document.getElementById('ib-muscle');
const ibVisceralInput = document.getElementById('ib-visceral');
const ibWaterInput = document.getElementById('ib-water');

/* features/calculators.js */
runCalculators2();
const ibPreviewBox = document.getElementById('ib-preview-box');
const ibPreview = document.getElementById('ib-preview');
const ibMessage = document.getElementById('ib-message');

/* features/calculators.js */
runCalculators3();

let inbodyEntries = [];
let checkinEntries = [];
let progressAppointment = null;
let progressSessions = [];

/* ملخص «تقدّمي» فوق شاشة المتابعة — في features/progress-summary.js */
initProgressSummary({ adamEmptyArt, libraryEntryById, sqL, getLang: function () { return lang; }, getProgressTargetEmail: function () { return progressTargetEmail; }, getClientEmail: function () { return clientEmail; }, getProgressSessions: function () { return progressSessions; } });

async function saveSessionNote(id, text) {
  const next = patchSession(progressSessions, id, { note: String(text || '').trim().slice(0, 500) });
  await setDoc(doc(db, 'progress', progressTargetEmail), { sessions: next }, { merge: true });
  progressSessions = next;
  if (progressTargetEmail === clientEmail) clientSessions = next;
}
let ibPickedImage = '';

/* features/calculators.js */
runCalculators4();

function clearIbPickedImage() {
  ibPickedImage = '';
  ibFile.value = '';
  ibPreview.removeAttribute('src');
  ibPreviewBox.classList.add('hidden');
  ibFileLabel.textContent = t('choose_image');
}

async function openProgress(email, returnScreen, showLabel) {
  if (!email) return;
  progressTargetEmail = email;
  progressReturnScreen = returnScreen;
  progressForClientLabel.classList.toggle('hidden', !showLabel);
  if (showLabel) progressForClientLabel.textContent = fill('progress_for_client', { name: clientNameOf(email) || email });

  ibMessage.textContent = '';
  ciMessage.textContent = '';
  apptMessage.textContent = '';
  clearIbPickedImage();

  fillCheckinSelects();
  if (!ibDateInput.value) setIbDate(dateStamp(new Date()));
  else paintIbDate();

  showScreen(progressScreen);
  showProgressTab('inbody');

  await loadProgressData();
}

async function loadProgressData() {
  try {
    const ibDoc = await getDoc(doc(db, 'inbody', progressTargetEmail));
    const ibData = ibDoc.exists() ? ibDoc.data() : {};
    inbodyEntries = Array.isArray(ibData.entries) ? ibData.entries : [];
    progressAppointment = ibData.nextAppointment || null;
  } catch (error) {
    inbodyEntries = [];
    progressAppointment = null;
  }
  renderInbodyList();
  renderAppointment();

  try {
    const ciDoc = await getDoc(doc(db, 'checkins', progressTargetEmail));
    const ciData = ciDoc.exists() ? ciDoc.data() : {};
    checkinEntries = Array.isArray(ciData.entries) ? ciData.entries : [];
  } catch (error) {
    checkinEntries = [];
  }
  renderCheckinList();
  try {
    const sessDoc = await getDoc(doc(db, 'progress', progressTargetEmail));
    progressSessions = (sessDoc.exists() && Array.isArray(sessDoc.data().sessions)) ? sessDoc.data().sessions : [];
    showLoad(progressTargetEmail, sessDoc.exists() ? sessDoc.data() : {});
  } catch (error) {
    progressSessions = [];
    showLoad(progressTargetEmail, {});
  }
  renderSessionsPanel();
  loadProgressPhotos();
  loadWearables();
  loadTestResults(progressTargetEmail);
}
async function saveInbodyDoc() {
  const email = progressTargetEmail;
  for (let i = 0; i < inbodyEntries.length; i++) {
    const entry = inbodyEntries[i];
    if (!entry || !entry.id || !ibIsInlineImage(entry.imageUrl)) continue;
    try {
      await ibWriteScan(email, entry);
      entry.hasImage = true;
      delete entry.imageUrl;
    } catch (error) {
      /* تفضل الصورة جوه القياس زي الأول — مفيش حاجة تضيع */
    }
  }
  inbodyEntries = keepNewestEntries(inbodyEntries, 400);
  await setDoc(doc(db, 'inbody', email), {
    entries: inbodyEntries,
    nextAppointment: progressAppointment
  }, { merge: true });
}

async function saveCheckinsDoc() {
  checkinEntries = keepNewestEntries(checkinEntries, 600);
  await setDoc(doc(db, 'checkins', progressTargetEmail), { entries: checkinEntries }, { merge: true });
}

/* ---------- InBody ---------- */

ibFile.addEventListener('change', async function () {
  const file = ibFile.files[0];
  if (!file) return;

  if (file.size > MAX_SOURCE_BYTES) {
    ibMessage.textContent = t('image_too_big');
    ibFile.value = '';
    return;
  }

  ibMessage.textContent = t('preparing_image');
  try {
    ibPickedImage = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
    ibPreview.src = ibPickedImage;
    ibPreviewBox.classList.remove('hidden');
    ibFileLabel.textContent = t('image_chosen');
    ibMessage.textContent = '';
  } catch (error) {
    ibMessage.textContent = t('image_failed');
    clearIbPickedImage();
  }
});

/* features/calculators.js */
runCalculators5();

function renderInbodyList() {
  inbodyChart(ibList, inbodyEntries, lang);
  ibList.innerHTML = '';
  if (!inbodyEntries.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('ib_empty');
    ibList.appendChild(empty);
    ibSummary.classList.add('hidden');
    return;
  }

  const sorted = inbodyEntries.slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });

  sorted.forEach(function (entry, index) {
    const previous = sorted[index + 1] || null;
    const item = document.createElement('li');
    item.className = 'ex-row';

    const top = document.createElement('div');
    top.className = 'ex-row-top';

    const dateEl = document.createElement('strong');
    dateEl.textContent = entry.date;
    top.appendChild(dateEl);

    const remove = document.createElement('button');
    remove.className = 'delete';
    remove.innerHTML = DELETE_ICON_SVG;
    remove.addEventListener('click', async function () {
      if (!confirm(t('confirm_delete'))) return;
      const backup = inbodyEntries;
      inbodyEntries = inbodyEntries.filter(function (e) { return e.id !== entry.id; });
      try {
        await saveInbodyDoc();
        renderInbodyList();
        if (entry.hasImage) {
          const owner = progressTargetEmail;
          delete ibScanCache[owner + '/' + entry.id];
          deleteDoc(doc(db, 'inbody', owner, 'scans', entry.id)).catch(function () {});
        }
      } catch (error) {
        inbodyEntries = backup;
        ibMessage.textContent = problemText(error);
      }
    });
    top.appendChild(remove);
    item.appendChild(top);

    if (entry.imageUrl) {
      const thumb = document.createElement('img');
      thumb.className = 'lib-thumb';
      thumb.src = entry.imageUrl;
      thumb.alt = '';
      thumb.addEventListener('click', function () {
        openPreview({ name: entry.date, imageUrl: entry.imageUrl });
      });
      item.appendChild(thumb);
    } else if (entry.hasImage) {
      /* الصورة في مستندها — بتتحمل بعد ما الكارت يظهر */
      const thumb = document.createElement('img');
      thumb.className = 'lib-thumb ib-scan-lazy';
      thumb.alt = '';
      thumb.dataset.scan = entry.id;
      const owner = progressTargetEmail;
      ibLoadScan(owner, entry.id).then(function (url) {
        if (url) thumb.src = url; else thumb.remove();
      });
      thumb.addEventListener('click', function () {
        if (thumb.src) openPreview({ name: entry.date, imageUrl: thumb.src });
      });
      item.appendChild(thumb);
    }

    const details = document.createElement('div');
    details.className = 'calc-result';
    details.appendChild(ibEntryLine(t('ib_weight_label'), entry.weight, t('calc_kg'), previous ? previous.weight : null));
    const bodyFatLine = ibEntryLine(t('ib_bodyfat_label'), entry.bodyFat, '%', previous ? previous.bodyFat : null);
    if (bodyFatLine) details.appendChild(bodyFatLine);
    const muscleLine = ibEntryLine(t('ib_muscle_label'), entry.muscleMass, t('calc_kg'), previous ? previous.muscleMass : null);
    if (muscleLine) details.appendChild(muscleLine);
    const visceralLine = ibEntryLine(t('ib_visceral_label'), entry.visceralFat, '', previous ? previous.visceralFat : null);
    if (visceralLine) details.appendChild(visceralLine);
    const waterLine = ibEntryLine(t('ib_water_label'), entry.bodyWater, '%', previous ? previous.bodyWater : null);
    if (waterLine) details.appendChild(waterLine);
    item.appendChild(details);

    if (entry.extra) item.appendChild(ibExtraChips(entry.extra));

    if (entry.notes) {
      const notes = document.createElement('div');
      notes.className = 'my-ex-notes';
      notes.textContent = entry.notes;
      item.appendChild(notes);
    }

    item.appendChild(ibAnalysisBlock(entry));

    ibList.appendChild(item);
  });

  if (sorted.length >= 2) {
    const latest = sorted[0];
    const first = sorted[sorted.length - 1];
    const days = Math.max(0, Math.round((new Date(latest.date) - new Date(first.date)) / 86400000));

    ibSummary.innerHTML = '';
    const title = document.createElement('h3');
    title.textContent = t('ib_summary_title');
    ibSummary.appendChild(title);

    const period = document.createElement('p');
    period.className = 'hint-text';
    period.textContent = fill('ib_summary_period', { from: first.date, to: latest.date, days: days });
    ibSummary.appendChild(period);

    const weightLine = ibEntryLine(t('ib_weight_label'), latest.weight, t('calc_kg'), first.weight);
    if (weightLine) ibSummary.appendChild(weightLine);
    const bodyFatLine = ibEntryLine(t('ib_bodyfat_label'), latest.bodyFat, '%', first.bodyFat);
    if (bodyFatLine) ibSummary.appendChild(bodyFatLine);
    const muscleLine = ibEntryLine(t('ib_muscle_label'), latest.muscleMass, t('calc_kg'), first.muscleMass);
    if (muscleLine) ibSummary.appendChild(muscleLine);

    ibSummary.classList.remove('hidden');
  } else {
    ibSummary.classList.add('hidden');
  }
}

function renderCheckinList() {
  ciList.innerHTML = '';
  if (!checkinEntries.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('checkin_empty');
    adamEmptyArt(empty, 'clipboard');
    ciList.appendChild(empty);
    return;
  }

  const sorted = checkinEntries.slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });

  sorted.forEach(function (entry) {
    const item = document.createElement('li');
    item.className = 'ex-row';

    const top = document.createElement('div');
    top.className = 'ex-row-top';

    const dateEl = document.createElement('strong');
    dateEl.textContent = entry.date + ' — ' + t('period_' + entry.period);
    top.appendChild(dateEl);

    const remove = document.createElement('button');
    remove.className = 'delete';
    remove.innerHTML = DELETE_ICON_SVG;
    remove.addEventListener('click', async function () {
      if (!confirm(t('confirm_delete'))) return;
      const backup = checkinEntries;
      checkinEntries = checkinEntries.filter(function (e) { return e.id !== entry.id; });
      try {
        await saveCheckinsDoc();
        renderCheckinList();
      } catch (error) {
        checkinEntries = backup;
        ciMessage.textContent = problemText(error);
      }
    });
    top.appendChild(remove);
    item.appendChild(top);

    const tags = document.createElement('div');
    tags.className = 'my-ex-meta';
    tags.textContent = t('energy_label') + ': ' + t('scale_level_' + entry.energy) + ' · ' +
      t('sleep_label') + ': ' + t('scale_level_' + entry.sleep) + ' · ' +
      t('soreness_label') + ': ' + t('soreness_level_' + entry.soreness) + ' · ' +
      t('adherence_label') + ': ' + t('adherence_' + entry.adherence);
    item.appendChild(tags);

    if (entry.note) {
      const note = document.createElement('div');
      note.className = 'my-ex-notes';
      note.textContent = entry.note;
      item.appendChild(note);
    }

    ciList.appendChild(item);
  });
}

document.getElementById('appt-save-btn').addEventListener('click', async function () {
  if (!progressTargetEmail) return;
  if (!apptDateInput.value) {
    apptMessage.textContent = t('appt_need_date');
    return;
  }

  const previous = progressAppointment;
  progressAppointment = {
    date: apptDateInput.value,
    time: apptTimeInput.value || '',
    note: apptNoteInput.value.trim()
  };

  try {
    apptMessage.textContent = t('saving');
    await saveInbodyDoc();
    renderAppointment();
    setStatusMessage(apptMessage, t('appt_saved_msg'), 'success');
  } catch (error) {
    progressAppointment = previous;
    apptMessage.textContent = problemText(error);
  }
});

document.getElementById('appt-clear-btn').addEventListener('click', async function () {
  if (!progressTargetEmail) return;

  const previous = progressAppointment;
  progressAppointment = null;

  try {
    apptMessage.textContent = t('saving');
    await saveInbodyDoc();
    renderAppointment();
    setStatusMessage(apptMessage, t('appt_cleared_msg'), 'success');
  } catch (error) {
    progressAppointment = previous;
    apptMessage.textContent = problemText(error);
  }
});

/* features/store-notify.js */
runStoreNotify1();

/* لوحة المالك: قصص النجاح ورسائل التواصل وطلبات الانضمام — في features/admin-inbox.js */
initAdminInbox({ setDoc, updateDoc, deleteDoc, db, MAX_SOURCE_BYTES, IMAGE_MAX_SIDE, t, fill, DELETE_ICON_SVG, setStatusMessage, providerSpecialties, specialtiesHaveFlag, specialtyListName, problemText, compressImage, iconSvg, refreshLeadsBadge, authEmailLower, getLang: function () { return lang; }, getCurrentProviderEmail: function () { return currentProviderEmail; } });

/* features/store-notify.js */
runStoreNotify2();

/* ============================================================
   الإشعارات
   ------------------------------------------------------------
   كل إشعار مستند في notifications فيه: لمين، من مين، نوعه،
   ونصه باللغتين (عشان لو غيّر اللغة يفضل مفهوم، وعشان إشعار
   الموبايل يوصل بلغة صاحبه هو مش لغة اللي بعت).
   الجرس بيسمع للمستندات دي لحظيًا، ولو صاحبها مفعّل إشعارات
   الموبايل بنطلب من Apps Script يبعتها — مجانًا من غير Blaze
   ============================================================ */

var notifItems = [];
var notifUnsub = null;
var notifFor = '';
var notifCleaned = false;
var teamBeforeEdit = {};
var notifUnreadTotal = null;

/* بنكتب النص باللغتين: بنبدّل اللغة لحظة ونرجعها — كل دوال الأسماء بتشتغل زي ما هي */
function withLang(target, fn) {
  const keep = lang;
  lang = target;
  try { return fn(); } finally { lang = keep; }
}
var joinPending = [];
var joinUnsub = null;

function startJoinWatch() {
  if (joinUnsub || !isFullAdminAccount()) return;
  try {
    joinUnsub = onSnapshot(collection(db, 'providerApplications'), function (snapshot) {
      joinPending = snapshot.docs
        .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
        .filter(function (app) { return app.status !== 'approved' && app.status !== 'rejected'; });
      paintAdminBadge();
      paintNotifBell();
      const screen = document.getElementById('notif-screen');
      if (screen && !screen.classList.contains('hidden')) renderNotifList();
    }, function () { joinUnsub = null; });
  } catch (error) {
    joinUnsub = null;
  }
}

function stopJoinWatch() {
  if (joinUnsub) {
    try { joinUnsub(); } catch (e) { /* تجاهل */ }
  }
  joinUnsub = null;
  joinPending = [];
}

function startNotifListener(email) {
  if (!email) return;
  if (notifFor === email && notifUnsub) return;
  stopNotifListener();
  notifFor = email;
  /* آخر ٥٠ إشعار بس — بدل قراءة كل إشعارات العميل من أول يوم.
     محتاج فهرس مركّب: notifications (to ASC, createdAt DESC, __name__ DESC)،
     scope: Collection — ده اللي فايربيز نفسه بيقترحه للاستعلام ده بالظبط. من غير الفهرس
     فايربيز بيرفض الاستعلام، والـfallback بيرجع للاستعلام القديم غير المحدود
     = نفس القراءات القديمة، يعني مفيش توفير. الفهرس شرط تشغيل مش اختياري. */
  const paint = function (snapshot) {
    notifItems = snapshot.docs
      .map(function (item) { return Object.assign({ id: item.id }, item.data()); })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    paintNotifBell();
    const screen = document.getElementById('notif-screen');
    if (screen && !screen.classList.contains('hidden')) renderNotifList();
    cleanOldNotifs();
  };
  const attach = function (q, allowFallback) {
    try {
      notifUnsub = onSnapshot(q, paint, function (err) {
        if (allowFallback && err && (err.code === 'failed-precondition' || err.code === 'invalid-argument')) {
          attach(query(collection(db, 'notifications'), where('to', '==', email)), false);
          return;
        }
        /* القواعد لسه ما اتنشرتش، أو خطأ تاني — الجرس يفضل فاضي */
      });
    } catch (error) {
      notifUnsub = null;
    }
  };
  attach(query(
    collection(db, 'notifications'),
    where('to', '==', email),
    orderBy('createdAt', 'desc'),
    limit(NOTIF_PAGE)
  ), true);
  refreshNotifCount(email);
}

/* عدّاد الجرس الحقيقي: استعلام تجميعي (aggregation) على غير المقروء كله،
   مش على الـ٥٠ اللي اتحمّلوا. التجميع بيحسب لكل ١٠٠٠ مستند قراءة واحدة،
   والفلترين هنا متساويين (to + read) فمش محتاج فهرس مركّب. */
var notifCountTimer = null;
/* «تحديد الكل» بينادي refreshNotifCount لكل إشعار — بنلمّها في نداء واحد
   بعد ٨٠٠ مللي هدوء بدل ٦٠ نداء تجميعي ورا بعض. */
function refreshNotifCountSoon(email) {
  if (notifCountTimer) clearTimeout(notifCountTimer);
  notifCountTimer = setTimeout(function () { notifCountTimer = null; refreshNotifCount(email); }, 800);
}

async function refreshNotifCount(email) {
  if (!email) return;
  try {
    const snap = await getCountFromServer(query(
      collection(db, 'notifications'),
      where('to', '==', email),
      where('read', '==', false)
    ));
    if (email !== notifFor) return;   /* اتأخر — الحساب اتغيّر، الرقم ده مش بتاعه */
    notifUnreadTotal = snap.data().count;
    paintNotifBell();
  } catch (error) { notifUnreadTotal = null; }
}

function stopNotifListener() {
  if (notifUnsub) {
    try { notifUnsub(); } catch (e) { /* تجاهل */ }
  }
  notifUnsub = null;
  notifFor = '';
  notifItems = [];
  notifUnreadTotal = null;   /* عدّاد الحساب اللي فات مايفضلش على الحساب اللي بعده */
  if (notifCountTimer) { clearTimeout(notifCountTimer); notifCountTimer = null; }
  notifCleaned = false;
  stopJoinWatch();
  paintNotifBell();
}

/* المقروء اللي عدّى عليه ٤٥ يوم بيتمسح — مرة واحدة في الجلسة */
function cleanOldNotifs() {
  if (notifCleaned) return;
  notifCleaned = true;
  const cutoff = new Date(Date.now() - NOTIF_KEEP_DAYS * 86400000).toISOString();
  (notifItems || [])
    /* إشعار مالوش createdAt مش بيتلمس — مش هنمسح حاجة إحنا مش فاهمين تاريخها */
    .filter(function (item) { return item.read && item.createdAt && String(item.createdAt) < cutoff; })
    .slice(0, 30)
    .forEach(function (item) {
      deleteDoc(doc(db, 'notifications', item.id)).catch(function () {});
    });
}

/* كل إشعار بيفتح المكان اللي يخصّه على طول */
function goToNotifTarget(item) {
  const target = item.target || '';
  if (target === 'join_admin' && isFullAdminAccount()) {
    document.getElementById('open-admin-panel-btn').click();
    showAdminSection('admin_provider_apps_title');
    loadProviderApplicationsAdmin();
    return;
  }
  if (target === 'complaints_admin' && isFullAdminAccount()) {
    document.getElementById('open-admin-panel-btn').click();
    showAdminSection('admin_complaints_title');
    loadAdminComplaints();
    return;
  }
  try {
    if (currentProviderEmail) {
      if (target === 'chat' && item.about) { openChatTeam(item.about, chatInboxScreen, item.aboutName); return; }
      if (target === 'chat_dm' && item.about) { openChatDm(item.about, currentProviderEmail, chatInboxScreen, { name: item.aboutName || clientNameOf(item.about) }); return; }
      if (target === 'squad' && item.about) { openSquad(item.about, clientsScreen); return; }
      if (target === 'hub') { openHub(item.about === 'approvals' && isFullAdminAccount() ? 'approvals' : null, clientsScreen); return; }
      if (target === 'bookings') { document.getElementById('open-bookings-btn').click(); return; }
      if (target === 'rewards_admin' && isFullAdminAccount()) { document.getElementById('open-admin-panel-btn').click(); showAdminSection('rewards_admin_title'); return; }
      if (target === 'social_admin' && isFullAdminAccount()) { document.getElementById('open-admin-panel-btn').click(); showAdminSection('social_admin_title'); loadSocialAdmin(); return; }
      if (item.about) { openCoachScreen(item.about, item.aboutName || clientNameOf(item.about), ''); return; }
      showScreen(clientsScreen);
      loadClients();
      return;
    }
    showScreen(clientScreen);
    if (target === 'chat') { openChatTeam(clientEmail, clientScreen); return; }
    if (target === 'chat_dm' && item.about) { openChatDm(clientEmail, item.about, clientScreen, { name: item.aboutName || '' }); return; }
    if (target === 'squad' && item.about) { openSquad(item.about, clientScreen); return; }
    if (target === 'injury') { document.getElementById('report-injury-btn').click(); return; }
    if (target === 'consult') { setClientMode('consult'); return; }
    if (target === 'complaints') { openComplaintsScreen(); return; }
    if (target === 'training' || target === 'nutrition' || target === 'rehab' || target === 'physio') { goClientMode(target); return; }
    goClientMode('home');
    if (target === 'friends') { socTab = 'friends'; socLoad().then(openSocSheet); }
    if (target === 'inbody') { openProgress(clientEmail, clientScreen, false); return; }
    if (target === 'tests') { openProgress(clientEmail, clientScreen, false).then(function () { showProgressTab('tests'); }); return; }
    if (target === 'challenges') { chalInit().then(openChalSheet); }
    if (target === 'rewards') { chalInit().then(openPtsSheet); }
  } catch (error) {
    showScreen(currentProviderEmail ? clientsScreen : clientScreen);
  }
}

/* features/store-notify.js */
runStoreNotify3();

/* ============================================================
   تذكيراتي — تمرين، أكل، مية، نوم
   ------------------------------------------------------------
   Apps Script (reminders.gs) بيبعتها من مواعيد العميل في «ملفي».
   هنا العميل بس بيقفل أو يفتح كل نوع، والاختيار بيتحفظ في
   clients/{email}.remind — كل نوع مفتوح لحد ما يقفله.
   ============================================================ */

const REMIND_KINDS = ['train', 'move', 'meals', 'water', 'wake', 'sleep', 'bookings', 'rehab', 'tips'];

/* features/exercise-sheets.js */
runExerciseSheets1();

/* ============================================================
   مكتبة التمارين الموسّعة
   ------------------------------------------------------------
   المكتبة بقت ٣ طبقات فوق بعض:
     ١) exercise-library.js + drills-library.js (زي ما هم)
     ٢) library/exercises-index.js — +٧٠٠ تمرين جديد بحقول كاملة
        (قسم فرعي، مستوى، نوع الوصفة، احتياطات) ورسوم مرخّصة
     ٣) تمارين برامج التأهيل نفسها بقت تظهر في البحث
   الفهرس بيتحمّل أول ما المدرب يفتح المكتبة بس — العميل اللي بيفتح
   برنامجه مش بينزّله خالص. والتفاصيل (الخطوات والنصايح) ملف لوحده
   بيتحمّل أول ما تمرين يتفتح
   ============================================================ */

var extraLib = null;
var extraLocalMedia = Object.assign({}, MEDIA_EXTRA);
var extraLibPromise = null;
var remoteLeftovers = [];
var libActiveSub = '';
var libMediaOnly = false;
var libSafeOnly = false;

/* features/exercise-sheets.js */
runExerciseSheets2();

function rebuildLibraryData() {
  /* الكتالوج الموحّد هو المكتبة. من غير السطر ده أي مكان بينادي
     ensureExtraLibrary/ensureRemoteLibrary (البيلدر، المستشار، البرامج)
     بيعيد بناء المكتبة القديمة ويكتب فوق الموحّد بصمت. */
  if (unifiedList) { libraryData = unifiedList; return; }
  const base = baseLibrary();
  const names = {};
  base.forEach(function (ex) {
    const en = (ex.name && typeof ex.name === 'object') ? ex.name.en : ex.name;
    if (en) names[normaliseName(en)] = true;
  });
  const leftovers = remoteLeftovers.filter(function (ex) {
    return !names[normaliseName(typeof ex.name === 'object' ? ex.name.en : ex.name)];
  });
  libraryData = base.concat(leftovers);
  libraryData.forEach(prepLibEntry);
}

function ensureExtraLibrary() {
  if (extraLibPromise) return extraLibPromise;
  extraLibPromise = import('./library/exercises-index.js?v=f10').then(function (mod) {
    extraLocalMedia = Object.assign({}, MEDIA_EXTRA, mod.LOCAL_MEDIA || {});
    // + التمارين اللي عندهم فن ADAM جاهز في media-adam وكانوا برّه المكتبة
    extraLib = (mod.EXERCISE_INDEX || []).map(expandIndexRow).concat(EXTRA_EXERCISES.map(expandIndexRow));
    trDict = null;
    /* الفهرس جه — خريطة التحذيرات القديمة بقت ناقصة، فبنبنيها من جديد */
    cautionIndex = null;
    // التمارين القديمة ممكن تكون اتجهّزت قبل ما رسومها توصل
    EXERCISE_LIBRARY.forEach(function (ex) { delete ex._media; delete ex._prepped; });
    rebuildLibraryData();
    return extraLib;
  }).catch(function () {
    // النت فصل — المكتبة الأصلية بتفضل شغالة، ونحاول تاني المرة الجاية
    extraLibPromise = null;
    return [];
  });
  return extraLibPromise;
}
(function () {
  const openBtn = document.getElementById('lib-anatomy-btn');
  const closeBtn = document.getElementById('anat-close');
  if (openBtn) openBtn.addEventListener('click', function () { libraryContext = 'coach'; openAnatomyViewer(); });
  if (closeBtn) closeBtn.addEventListener('click', closeAnatomyViewer);
  window.addEventListener('message', async function (e) {
    if (e.origin !== location.origin) return;
    const d = e.data;
    if (d && d.type === 'adam-open-consult') {
      closeAnatomyViewer();
      try {
        if (typeof clientEmail !== 'undefined' && clientEmail) {
          setClientMode('consult');
          runModeLoader('consult');
          if (typeof d.topic === 'string' && clientConsultText && !clientConsultText.value) {
            clientConsultText.value = (document.documentElement.lang === 'en' ? 'I would like help with: ' : 'محتاج مساعدة بخصوص: ') + d.topic.slice(0, 80);
          }
        }
      } catch (err) {}
      return;
    }
    if (!d || d.type !== 'adam-open-ex' || typeof d.id !== 'string') return;
    try { await ensureExtraLibrary(); } catch (err) {}
    const ex = libraryEntryById(d.id);
    if (ex) openExerciseSheet(ex);
  });
})();

/* features/exercise-sheets.js */
runExerciseSheets3();
document.getElementById('lib-media-only').addEventListener('click', function () {
  libMediaOnly = !libMediaOnly;
  this.classList.toggle('active', libMediaOnly);
  resetLibPage(); renderLibrary();
});
document.getElementById('lib-safe-only').addEventListener('click', function () {
  libSafeOnly = !libSafeOnly;
  this.classList.toggle('active', libSafeOnly);
  resetLibPage(); renderLibrary();
});


/* ============================================================
   الترجمة للنصوص المحفوظة
   ------------------------------------------------------------
   البرامج والمكملات والأجهزة بتتنسخ جوه برنامج العميل بلغة المدرب
   وقت ما اتضافت. فلو العميل قلب اللغة كان بيلاقي عربي. بنعمل قاموس
   من كل نص موجود باللغتين في المكتبات، وأي نص محفوظ مطابق لنص فيه
   بيتعرض باللغة الحالية. النص اللي المدرب كتبه بإيده بيفضل زي ما هو
   — ده كلامه هو مش ترجمة. وده بيصلّح البرامج القديمة المحفوظة كمان
   ============================================================ */

var trDict = null;

function buildTrDict() {
  const d = { ar: {}, en: {} };
  const add = function (ar, en) {
    if (typeof ar !== 'string' || typeof en !== 'string' || !ar.trim() || !en.trim() || ar === en) return;
    const ka = trKey(ar), ke = trKey(en);
    if (!d.ar[ka]) d.ar[ka] = en;
    if (!d.en[ke]) d.en[ke] = ar;
  };
  const walk = function (node, depth) {
    if (!node || typeof node !== 'object' || depth > 8) return;
    if (Array.isArray(node)) { node.forEach(function (x) { walk(x, depth + 1); }); return; }
    if (typeof node.ar === 'string' && typeof node.en === 'string') add(node.ar, node.en);
    if (typeof node.title === 'string' && typeof node.titleEn === 'string') add(node.title, node.titleEn);
    if (typeof node.body === 'string' && typeof node.bodyEn === 'string') add(node.body, node.bodyEn);
    Object.keys(node).forEach(function (k) { if (node[k] && typeof node[k] === 'object') walk(node[k], depth + 1); });
  };
  [REHAB_TEMPLATES, SUPPLEMENT_LIBRARY, MODALITIES, MODALITY_PROTOCOLS, SPORT_TEMPLATES, NUTRITION_PROGRAMS, MED_LIBRARY_SEED, EXERCISE_LIBRARY, FOOD_LIBRARY, (typeof extraLib !== 'undefined' && extraLib) || []]
    .forEach(function (lib) { walk(lib, 0); });
  // مراحل التأهيل: "اسم التمرين — ٣ × ١٠" وغيره بيتكتب من الحقول دي بالظبط
  Object.keys(MODALITY_VALUES_EN).forEach(function (ar) { add(ar, MODALITY_VALUES_EN[ar]); });
  trDict = d;
}

/* features/exercise-sheets.js */
runExerciseSheets4();
let advisorDomain = 'training';
let advisorThreads = { training: [], rehab: [], nutrition: [], case: [] };
let advisorBackups = {};
let advisorBusy = false;
let advisorClient = '';
let advisorInjuries = null;         /* بلاغات الإصابة للعميل المفتوح — بتتقرا مرة */

/* الصندوق بيتنقل لأول التبويب المفتوح، والشات بتاع المجال ده بيظهر */
function advisorPlace(mode) {
  const box = advEl('advisor-box');
  if (!box) return;
  const panel = advEl(ADV_PANEL[mode] || '');
  const domain = ADV_MODE_DOMAIN[mode];
  if (!panel || !domain) { box.classList.add('hidden'); return; }
  if (box.parentNode !== panel) panel.insertBefore(box, panel.firstChild);
  if (domain !== advisorDomain) {
    advisorDomain = domain;
    advEl('advisor-panel').classList.add('hidden');
    advEl('advisor-open-btn').classList.remove('hidden');
    advEl('advisor-msg').textContent = '';
  }
  advEl('advisor-sub').textContent = t(domain === 'training' ? 'adv_sub' : 'adv_sub_' + domain);
  const quick = advEl('advisor-quick');
  quick.innerHTML = '';
  ADV_QUICK[domain].forEach(function (key) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'secondary';
    b.dataset.q = key;
    b.textContent = t(key);
    b.addEventListener('click', function () { advisorSend(t(key)); });
    quick.appendChild(b);
  });
  box.classList.toggle('hidden', advisorAllowed !== true);
  advisorRender();
}

async function advisorOnClientOpen() {
  const box = advEl('advisor-box');
  if (!box) return;
  if (advisorClient !== currentClient) {
    advisorClient = currentClient;
    advisorThreads = { training: [], rehab: [], nutrition: [], case: [] };
    advisorBackups = {};
    advisorInjuries = null;
    advEl('advisor-panel').classList.add('hidden');
    advEl('advisor-open-btn').classList.remove('hidden');
    advEl('advisor-msg').textContent = '';
  }
  box.classList.add('hidden');
  await advisorCheckAccess();
  advisorPlace(coachMode);
}

async function advisorLoadInjuries() {
  if (advisorInjuries) return advisorInjuries;
  try {
    const reports = await fetchClientInjuryReports(currentClient);
    advisorInjuries = reports.slice(0, 5).map(function (r) {
      return { bodyParts: r.bodyParts || [], description: String(r.description || '').slice(0, 400), status: r.status || '', reported: String(r.createdAt || '').slice(0, 7) };
    });
  } catch (error) {
    advisorInjuries = [];
  }
  return advisorInjuries;
}

/* ---------- الشات ---------- */

async function advisorSend(text) {
  text = String(text || '').trim();
  if (!text || advisorBusy) return;
  if (!(await askAiConsent(true))) return;
  const domain = advisorDomain;
  const thread = advisorThreads[domain];
  const input = advEl('advisor-input');
  const msg = advEl('advisor-msg');
  advisorBusy = true;
  const forClient = currentClient;
  thread.push({ from: 'specialist', text: text });
  input.value = '';
  advisorRender();
  msg.className = 'message';
  msg.textContent = t('adv_loading_lib');
  try {
    const payload = await advisorPayload(domain);
    msg.textContent = t('adv_thinking');
    payload.messages = thread.map(function (m) { return { from: m.from, text: m.text }; });
    const data = await advisorCall('adv_chat', payload);
    if (forClient !== currentClient) return;    /* المتخصص فتح عميل تاني وهو مستني */
    if (!data || !data.ok) throw new Error((data && data.error) || '—');
    thread.push({ from: 'advisor', text: data.reply, week: data.week || null, phases: data.phases || null, nutrition: data.nutrition || null,
      flags: data.flags || [], watch: data.watch || [], dropped: data.dropped || 0 });
    msg.textContent = typeof data.left === 'number' ? fill('adv_left', { n: data.left }) : '';
  } catch (error) {
    if (forClient !== currentClient) return;
    thread.pop();                              /* السؤال يرجع للخانة عشان تبعته تاني */
    input.value = text;
    msg.className = 'message error';
    msg.textContent = t('adv_err') + error.message;
  } finally {
    advisorBusy = false;
    if (forClient === currentClient) advisorRender();
  }
}

async function advisorApply(msg) {
  const domain = msg.week ? 'training' : (msg.phases ? 'rehab' : 'nutrition');
  if (!confirm(t(domain === 'training' ? 'adv_confirm' : (domain === 'rehab' ? 'adv_confirm_rehab' : 'adv_confirm_nut')))) return;
  const bad = advisorConditionKeys();
  if (domain !== 'nutrition') {
    await ensureLibraryImagesLoaded();
    await ensureExtraLibrary();
    await ensureExerciseDetails();
  }
  if (domain === 'training') {
    saveCurrentDay();
    advisorBackups.training = JSON.parse(JSON.stringify(coachWeek));
    msg.week.forEach(function (d) {
      const target = coachWeek[d.day];
      if (!target) return;
      target.rest = !!d.rest;
      target.title = d.rest ? '' : (d.title || '');
      target.sections = blankSections();
      if (d.rest) return;
      d.items.forEach(function (it) {
        if (!target.sections[it.section]) return;
        const built = advisorBuildExercise(it, bad, 'training');
        if (built) target.sections[it.section].push(built);
      });
    });
    coachSession = 0;
    showCoachDay();
  } else if (domain === 'rehab') {
    readRehabFields();
    advisorBackups.rehab = JSON.parse(JSON.stringify(coachRehab));
    coachRehab.phases = msg.phases.map(function (ph) {
      return { name: ph.name, goal: ph.goal, criteria: ph.criteria, exercises: ph.items.map(function (it) { return advisorBuildExercise(it, bad, 'rehab'); }).filter(Boolean) };
    });
    coachRehab.currentPhase = 0;
    showRehab();
  } else {
    readTargets();
    advisorBackups.nutrition = JSON.parse(JSON.stringify(coachNutrition));
    const n = msg.nutrition;
    if (n.targets && n.targets.kcal) coachNutrition.targets = { kcal: n.targets.kcal, protein: n.targets.protein, carbs: n.targets.carbs, fat: n.targets.fat };
    n.dayPlans.forEach(function (dp) {
      dp.days.forEach(function (d) {
        const day = { meals: blankMeals() };
        MEAL_KEYS.forEach(function (key) {
          (dp.meals[key] || []).forEach(function (it) {
            if (it.custom) {
              day.meals[key].push({ name: it.name, foodId: '', grams: it.grams, c100: it.kcal100, p100: it.p100 || 0, cb100: it.cb100 || 0, f100: it.f100 || 0 });
              return;
            }
            const food = foodById(it.id);
            if (food) day.meals[key].push(makeFoodItem(food, it.grams));
          });
        });
        coachNutrition.week[d] = day;
      });
    });
    if (n.supplements.length) {
      coachNutrition.supplements = n.supplements.map(function (sp) {
        const src = supplementById(sp.id);
        return src ? { supId: src.id, name: src[lang] || src.ar, dose: sp.dose || suppText(src.dose), when: sp.when || suppText(src.when), note: sp.note || '' } : null;
      }).filter(Boolean);
    }
    showNutrition();
  }
  const m = advEl('advisor-msg');
  m.className = 'message success';
  m.textContent = t('adv_applied');
  advisorRender();
  advisorCall('adv_applied').catch(function () {});
}

(function () {
  if (!advEl('advisor-box')) return;
  advEl('advisor-open-btn').addEventListener('click', function () {
    advEl('advisor-panel').classList.remove('hidden');
    advEl('advisor-open-btn').classList.add('hidden');
    advisorRender();
    advEl('advisor-input').focus();
  });
  advEl('advisor-close-btn').addEventListener('click', function () {
    advEl('advisor-panel').classList.add('hidden');
    advEl('advisor-open-btn').classList.remove('hidden');
  });
  advEl('advisor-send-btn').addEventListener('click', function () { advisorSend(advEl('advisor-input').value); });
  advEl('advisor-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); advisorSend(advEl('advisor-input').value); }
  });
  advEl('advisor-undo-btn').addEventListener('click', function () {
    const backup = advisorBackups[advisorDomain];
    if (!backup) return;
    if (advisorDomain === 'training') { coachWeek = backup; coachSession = 0; showCoachDay(); }
    else if (advisorDomain === 'rehab') { coachRehab = backup; showRehab(); }
    else if (advisorDomain === 'nutrition') { coachNutrition = backup; showNutrition(); }
    delete advisorBackups[advisorDomain];
    const m = advEl('advisor-msg');
    m.className = 'message';
    m.textContent = t('adv_undone');
    advisorRender();
  });
})();

initDrive({
  t, fill, scriptCall, compressImage, chatPost, addShot,
  lightbox, lightboxTitle, lightboxImages, chatMessage,
  getChatEmail: function () { return currentChatEmail; },
  getClientEmail: function () { return clientEmail; }
});

/* features/health-connect.js */
runHealthConnect1();


/* ============================================================
   الساعات الذكية — ملف التمرين + نبض مباشر بالبلوتوث
   ------------------------------------------------------------
   • ملف: GPX / TCX / FIT (أي ساعة تقريبًا بتصدّر واحد منهم).
     بنقرا الملف على جهاز العميل نفسه، وبنحفظ الملخص بس (المدة، المسافة،
     النبض، السعرات، مناطق النبض، ٦٠ نقطة نبض للرسمة) — مش المسار.
   • بلوتوث: خدمة heart_rate القياسية — حزام صدر أو ساعة بتبث النبض.
   • التمرين بيتحسب يوم تمرين في التزام العميل (progress.history).
   ============================================================ */

let wearSessions = [];

async function loadWearables() {
  if (!document.getElementById('wr-list')) return;
  let wearHealth = null;
  try {
    const snap = await getDoc(doc(db, 'wearables', progressTargetEmail));
    wearSessions = snap.exists() && Array.isArray(snap.data().sessions) ? snap.data().sessions : [];
    wearHealth = snap.exists() ? (snap.data().health || null) : null;
  } catch (error) {
    wearSessions = [];
  }
  renderWearables();
  /* البلوتوث للعميل نفسه بس — مش للمدرب وهو فاتح متابعة العميل */
  document.getElementById('wr-ble-box').classList.toggle('hidden', progressTargetEmail !== clientEmail);
  /* ملخص صحة Apple / Health Connect (adam-health-sync.js): للمدرب، وللعميل من المتصفح */
  if (typeof window.__adamHealthView === 'function') {
    try { window.__adamHealthView(progressTargetEmail, wearHealth, progressTargetEmail === clientEmail); } catch (e) { /* العرض اختياري */ }
  }
  stravaRefresh(true);
}

/* بيحفظ التمرين، وبيحسب اليوم يوم تمرين في التزام العميل */
async function wearSave(session) {
  if (wearSessions.some(function (w) { return w.id === session.id; })) return 'dup';
  wearSessions = [session].concat(wearSessions).sort(function (a, b) { return String(b.start).localeCompare(String(a.start)); }).slice(0, WEAR_KEEP);
  await setDoc(doc(db, 'wearables', progressTargetEmail), { sessions: wearSessions, updatedAt: new Date().toISOString() }, { merge: true });
  let counted = false;
  if (progressTargetEmail === clientEmail) {
    try {
      const day = dateStamp(new Date(session.start));
      const snap = await getDoc(doc(db, 'progress', clientEmail));
      const history = snap.exists() && Array.isArray(snap.data().history) ? snap.data().history.slice() : [];
      if (history.indexOf(day) === -1) {
        history.push(day);
        history.sort();
        await setDoc(doc(db, 'progress', clientEmail), { history: history.slice(-400) }, { merge: true });
        if (typeof progressHistory !== 'undefined') progressHistory = history;
        counted = true;
      }
    } catch (error) { /* التمرين اتحفظ في كل الأحوال */ }
  }
  renderWearables();
  if (progressTargetEmail === clientEmail) { engSetWear(wearSessions); engRefreshSoon(); }
  return counted ? 'counted' : 'ok';
}

/* features/health-connect.js */
runHealthConnect2();

async function stravaSync(force) {
  const msg = document.getElementById('wr-message');
  try {
    const res = await scriptCall('strava_sync', { force: !!force });
    if (!res || !res.ok) throw new Error((res && res.error) || '—');
    if (res.skipped) return;
    let added = 0;
    const days = {};
    (res.activities || []).forEach(function (a) {
      const t0 = Date.parse(a.start);
      /* نفس التمرين ممكن يكون اترفع كملف قبل كده — بنقارن بوقت البداية */
      const dup = wearSessions.some(function (w) { return w.id === a.id || Math.abs(Date.parse(w.start) - t0) < 90000; });
      if (dup || !a.durationSec) return;
      wearSessions.push(a);
      days[dateStamp(new Date(t0))] = true;
      added++;
    });
    if (added) {
      wearSessions.sort(function (x, y) { return String(y.start).localeCompare(String(x.start)); });
      wearSessions = wearSessions.slice(0, WEAR_KEEP);
      await setDoc(doc(db, 'wearables', clientEmail), { sessions: wearSessions, updatedAt: new Date().toISOString() }, { merge: true });
      try {
        const snap = await getDoc(doc(db, 'progress', clientEmail));
        const history = snap.exists() && Array.isArray(snap.data().history) ? snap.data().history.slice() : [];
        Object.keys(days).forEach(function (d) { if (history.indexOf(d) === -1) history.push(d); });
        history.sort();
        await setDoc(doc(db, 'progress', clientEmail), { history: history.slice(-400) }, { merge: true });
        progressHistory = history;
      } catch (error) { /* التمارين اتحفظت في كل الأحوال */ }
      renderWearables();
      engSetWear(wearSessions);
      engRefreshSoon();
    }
    if (force || added) setStatusMessage(msg, added ? fill('wr_strava_synced', { n: added }) : t('wr_strava_none'), 'success');
  } catch (error) {
    msg.className = 'message error';
    msg.textContent = t('wr_strava_failed') + error.message;
  }
}


/* ============================================================
   حلقات ADAM — الحلقات اليومية + السلسلة + النجوم + المستويات + الشارات

   engage/{email} = {
     days: { 'YYYY-MM-DD': [closed, avail, km] }
           البتّات: 1 تمرين · 2 أكل · 4 ماية · 8 (مع 1) = يوم راحة في البرنامج
     start, xp, level, stars, streak, best, trainDays, km, weekStars,
     badges: { id: 'YYYY-MM-DD' }, seen: { level, star, chest }, nudge, updatedAt }

   كل يوم بيتحسب من البيانات الأصلية (progress / foodlog / activity /
   wearables). آخر كام يوم بس بيتعادوا — الأقدم بيتثبت، عشان لو المدرب
   غيّر البرنامج النهارده النجوم القديمة ماتضيعش.
   ============================================================ */

const ENG_REST = 8;
const ENG_FIRST_DAYS = 60;      /* أول مرة: بنحسب له اللي عمله قبل كده */
const ENG_MIN_RECOMPUTE = 7;
const ENG_KEEP_DAYS = 400;

let engDoc = null;
let engReady = false;
let engFirstRun = false;
let engStats = null;

/* features/health-connect.js */
runHealthConnect3();
let engWearDays = {};
let engRehabHistory = [];
let engPrevToday = null;
let engSaveTimer = null;
let engRefreshTimer = null;
let engLastSaved = '';
let engQueue = [];
let engShowing = false;
let engLoadToken = 0;
let engWelcome = null;

/* ---------- تحميل وحفظ ---------- */

let engEmail = '';

async function engInit(email) {
  /* نفس العميل اتحمّل تاني (تحديث الشاشة) — نكمّل على اللي معانا */
  if (engReady && engDoc && engEmail === email) { engRefresh(); return; }
  const token = ++engLoadToken;
  engEmail = email;
  engReady = false;
  engDoc = null;
  engStats = null;
  engWelcome = null;
  engPrevToday = null;
  engQueue = [];
  engWearDays = {};
  renderEngCard();
  if (!engIsSelf()) return;
  let data = null;
  try {
    const snap = await getDoc(doc(db, 'engage', email));
    data = snap.exists() ? snap.data() : null;
  } catch (error) { data = null; }
  try {
    const snap = await getDoc(doc(db, 'wearables', email));
    const sessions = snap.exists() && Array.isArray(snap.data().sessions) ? snap.data().sessions : [];
    engSetWear(sessions);
  } catch (error) { /* من غير الساعة عادي */ }
  try {
    const snap = await getDoc(doc(db, 'bonus', email));
    engBonus = snap.exists() && Array.isArray(snap.data().items) ? snap.data().items : [];
  } catch (error) { engBonus = []; }
  if (token !== engLoadToken) return;
  engDoc = data;
  engFirstRun = !data;
  engReady = true;
  engRefresh();
}

/* ويدجت الشاشة الرئيسية في تطبيق أندرويد: نرسل ملخص اليوم فقط (التمرين والماء والسلسلة).
   لا وزن ولا إصابات ولا بيانات طبية، لأن أي شخص يرى شاشة الهاتف يراه. خارج التطبيق لا يحدث شيء. */
let nativeWidgetLast = '';
function pushNativeWidget(s) {
  const w = window.AdamNativeWidget;
  if (!w || typeof w.set !== 'function') return;
  try {
    const day = (clientWeek && clientWeek[sessionDay]) || null;
    const rest = !!(day && day.rest);
    const hasWork = !!(day && !rest && dayCount(day) > 0);
    let title = day ? String(tr(day.title) || '') : '';
    if (!title && hasWork) title = t('today_workout');
    const log = isLoggingDay() ? logDay() : null;
    const data = {
      lang: lang === 'en' ? 'en' : 'ar',
      date: dateStamp(new Date()),
      workout: hasWork ? title.slice(0, 60) : '',
      workoutDone: hasWork && wholeDayDone(day),
      rest: rest,
      water: log ? Math.max(0, Number(log.water) || 0) : 0,
      waterGoal: waterGoal(),
      streak: (s && s.streak) || 0
    };
    const key = JSON.stringify(data);
    if (key === nativeWidgetLast) return;
    nativeWidgetLast = key;
    w.set(data);
  } catch (e) { /* الويدجت اختياري */ }
}
function clearNativeWidget() {
  nativeWidgetLast = '';
  try { if (window.AdamNativeWidget && typeof window.AdamNativeWidget.set === 'function') window.AdamNativeWidget.set(null); } catch (e) { /* اختياري */ }
}

function engSetWear(sessions) {
  engWearDays = {};
  (sessions || []).forEach(function (w) {
    if (!w || !w.start) return;
    const day = dateStamp(new Date(w.start));
    engWearDays[day] = (engWearDays[day] || 0) + (Number(w.distanceM) || 0) / 1000;
    engWearDays['@' + day] = true;
  });
}

function engRefreshSoon() {
  if (!engReady) return;
  clearTimeout(engRefreshTimer);
  engRefreshTimer = setTimeout(engRefresh, 350);
}

function engRefresh() {
  if (!engReady || !engIsSelf()) return;
  const s = engCompute();
  const prev = engStats;
  engStats = s;
  pushNativeWidget(s);
  const seen = Object.assign({ level: 0, star: '', chest: '' }, (engDoc && engDoc.seen) || {});

  if (engFirstRun) {
    engFirstRun = false;
    seen.level = s.level;
    if (s.todayStar) seen.star = todayStamp;
    if (s.chestToday) seen.chest = todayStamp;
    /* الترحيب جوه الكارت نفسه مش شاشة فوق كل حاجة — أول فتحة فيها حاجات تانية كتير */
    engWelcome = { xp: s.xp };
  } else {
    /* حلقة اتقفلت دلوقتي قدّامه */
    const now = s.today ? s.today.m : 0;
    if (engPrevToday !== null) {
      ENG_RINGS.forEach(function (ring) {
        if ((now & ring.bit) && !(engPrevToday.m & ring.bit) && !(now & ENG_REST && ring.bit === 1)) {
          engToast(fill('eng_toast_ring', { r: t('eng_rn_' + ring.key) }));
        }
      });
      if (s.todayCounts && !engPrevToday.counts && !s.todayStar) engToast(fill('eng_toast_counted', { n: s.streak }));
    }
    if (s.todayStar && seen.star !== todayStamp) {
      seen.star = todayStamp;
      engCelebrate({ kind: 'star', emoji: 'star', title: t('eng_cel_star_t'), body: fill('eng_cel_star_b', { n: s.stars }) + (s.comebackToday ? ' ' + t('eng_cel_comeback') : ''), share: 'today' });
    }
    if (s.chestToday && seen.chest !== todayStamp) {
      seen.chest = todayStamp;
      engCelebrate({ kind: 'chest', emoji: 'gift', title: t('eng_cel_chest_t'), body: fill('eng_cel_chest_b', { d: s.chestToday.n, w: engDaysWord(s.chestToday.n), n: s.chestToday.xp }), share: 'streak' });
    }
    if (s.level > (seen.level || 0)) {
      const lv = ENG_LEVELS[s.level];
      engCelebrate({ kind: 'level', emoji: lv.icon, title: fill('eng_cel_level_t', { lvl: t('eng_lv_' + lv.id) }), body: fill('eng_cel_level_b', { n: s.xp }), share: 'level' });
    }
    seen.level = Math.max(seen.level || 0, s.level);
    const had = (engDoc && engDoc.badges) || {};
    ENG_BADGES.forEach(function (b) {
      if (s.badges[b.id] && !had[b.id]) {
        engCelebrate({ kind: 'badge', emoji: b.icon, title: fill('eng_cel_badge_t', { b: t('eng_b_' + b.id) }), body: t('eng_bd_' + b.id), share: 'badge:' + b.id });
      }
    });
  }
  engPrevToday = { m: s.today ? s.today.m : 0, counts: !!s.todayCounts };

  engDoc = Object.assign({}, engDoc || {}, {
    days: s.days, start: s.start, lastDay: todayStamp, xp: s.xp, level: s.level, stars: s.stars,
    streak: s.streak, best: s.best, trainDays: s.trainDays, km: s.km, weekStars: s.weekStars,
    todayMask: s.today ? s.today.m : 0, todayAvail: s.today ? s.today.a : 0,
    badges: s.badges, seen: seen
  });
  if (engDoc.nudge === undefined) engDoc.nudge = true;
  renderEngCard();
  if (engSheet && !engSheet.classList.contains('hidden')) renderEngSheet();
  if (typeof chalLoaded !== 'undefined' && chalLoaded) renderChalRow();
  engSaveSoon();
  return prev;
}

function engSaveSoon() {
  clearTimeout(engSaveTimer);
  engSaveTimer = setTimeout(engSave, 1500);
}

async function engSave() {
  if (!engDoc || !engIsSelf()) return;
  const payload = Object.assign({}, engDoc, { updatedAt: new Date().toISOString() });
  const sig = JSON.stringify(Object.assign({}, payload, { updatedAt: '' }));
  if (sig === engLastSaved) return;
  try {
    await setDoc(doc(db, 'engage', clientEmail), payload);
    engLastSaved = sig;
    socSyncPub();
  } catch (error) { /* المرة الجاية */ }
}

function renderEngCard() {
  const card = document.getElementById('eng-card');
  if (!card) return;
  const s = engStats;
  if (!engReady || !s || !s.today || !s.today.a) {
    card.classList.add('hidden');
    renderEngRecap();
    return;
  }
  card.classList.remove('hidden');
  card.innerHTML = '';

  if (engWelcome) {
    const hi = document.createElement('div');
    hi.className = 'eng-welcome';
    const title = document.createElement('strong');
    title.innerHTML = glyph('target') + ' ';
    title.appendChild(document.createTextNode(t('eng_cel_welcome_t')));
    const text = document.createElement('p');
    text.textContent = engWelcome.xp ? fill('eng_cel_welcome_b', { xp: engWelcome.xp }) : t('eng_cel_welcome_b0');
    const gotIt = document.createElement('button');
    gotIt.type = 'button';
    gotIt.className = 'eng-welcome-ok';
    gotIt.textContent = t('eng_ok');
    gotIt.addEventListener('click', function () { engWelcome = null; renderEngCard(); });
    hi.append(title, text, gotIt);
    card.appendChild(hi);
  }

  const main = document.createElement('button');
  main.type = 'button';
  main.className = 'eng-main';
  main.setAttribute('aria-label', t('eng_sheet_title'));
  const rings = document.createElement('div');
  rings.className = 'eng-rings' + (s.todayStar ? ' star' : '');
  rings.innerHTML = engRingsSvg(s.today.frac, s.today.a, 108) + (s.todayStar ? '<span class="eng-star">' + glyph('star') + '</span>' : '');
  const side = document.createElement('div');
  side.className = 'eng-side';
  const streak = document.createElement('div');
  streak.className = 'eng-streak' + (s.streak ? '' : ' zero');
  streak.innerHTML = '<span class="eng-fire">' + glyph('flame') + '</span>';
  const num = document.createElement('strong');
  num.textContent = s.streak;
  const unit = document.createElement('span');
  unit.textContent = engDaysWord(s.streak);
  streak.append(num, unit);
  if (s.streak && s.shieldReady) {
    const sh = document.createElement('span');
    sh.className = 'eng-shield';
    sh.title = t('eng_shield_ready');
    sh.innerHTML = glyph('shield');
    streak.appendChild(sh);
  }
  const week = document.createElement('div');
  week.className = 'eng-week';
  week.innerHTML = glyph('star') + ' ';
  week.appendChild(document.createTextNode(fill('eng_stars_week', { n: s.weekStars })));
  side.append(streak, week, engLevelBlock(s, false));
  main.append(rings, side);
  main.addEventListener('click', openEngSheet);
  card.appendChild(main);

  const legend = document.createElement('div');
  legend.className = 'eng-legend';
  engLegendItems(s).forEach(function (item) {
    const el = document.createElement('span');
    el.className = 'eng-lg eng-lg-' + item.key + (item.done ? ' done' : '');
    const dot = document.createElement('i');
    const label = document.createElement('span');
    label.textContent = t('eng_ring_' + item.key) + ' ';
    const val = document.createElement('bdi');
    const doneMark = item.done && (item.key !== 't' || !(s.today.m & ENG_REST));
    if (doneMark) val.innerHTML = glyph('check'); else val.textContent = item.text;
    el.append(dot, label, val);
    legend.appendChild(el);
  });
  card.appendChild(legend);

  const nudge = document.createElement('div');
  nudge.className = 'eng-nudge' + (s.todayStar ? ' star' : '');
  nudge.textContent = engNudgeText(s);
  card.appendChild(nudge);

  renderEngRecap();
}

/* features/social.js */
runSocial1();

function engNextCelebration() {
  const box = document.getElementById('eng-celebrate');
  const item = engQueue.shift();
  if (!box || !item) { engShowing = false; return; }
  engShowing = true;
  box.dataset.kind = item.kind;
  document.getElementById('eng-cel-emoji').innerHTML = glyph(item.emoji);
  document.getElementById('eng-cel-title').textContent = item.title;
  document.getElementById('eng-cel-body').textContent = item.body;
  const share = document.getElementById('eng-cel-share');
  share.classList.toggle('hidden', !item.share);
  share.onclick = function () { engShare(item.share); };
  box.classList.remove('hidden');
  engConfetti(document.getElementById('eng-confetti'));
}

/* كارت المشاركة بلوجو ADAM (ستوري) — في features/share-card.js */
initShareCard({ t, fill, engDaysWord, engToast, getLang: function () { return lang; }, getClientName: function () { return clientName; }, getEngStats: function () { return engStats; } });

let socFriendships = [];
let socPubs = {};
let socMyCode = '';
let socApproval = true;
let socLoaded = false;
let socLoading = null;
let socTab = 'feed';
let socFlash = '';   /* رسالة نجاح بتفضل ظاهرة بعد ما الشيت يترسم تاني */

/* ---------- التحميل ---------- */

async function socInit() {
  if (!engIsSelf()) { socLoaded = false; renderSocBar(); return; }
  socSeenLoad();
  socLoading = socLoad();
  await socLoading;
  socPendingCodeFromLink();
}

async function socLoad() {
  const me = socMe();
  try {
    const cfg = await getDoc(doc(db, 'appConfig', 'social'));
    socApproval = !(cfg.exists() && cfg.data().approval === false);
  } catch (e) { socApproval = true; }
  try {
    const snap = await getDocs(query(collection(db, 'friendships'), where('members', 'array-contains', me)));
    socFriendships = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
  } catch (e) { socFriendships = []; }

  /* ملخّصات الصحاب — لو صاحبك لسه مافتحش بعد ما بقيتوا صحاب مش هنقدر نقراه، عادي */
  socPubs = {};
  let myPub = null;
  await Promise.all([me].concat(socActiveEmails()).map(async function (email) {
    try {
      const snap = await getDoc(doc(db, 'pub', email));
      if (snap.exists()) {
        if (email === me) myPub = snap.data();
        else socPubs[email] = snap.data();
      }
    } catch (e) { /* مش مسموح لسه */ }
  }));
  socMyCode = (myPub && myPub.code) || '';
  if (!socMyCode) socMyCode = await socMakeCode();

  await socLoadStories();
  await socLoadCheers();
  socLoaded = true;
  socSyncPub(myPub);
  renderSocBar();
  if (socSheet && !socSheet.classList.contains('hidden')) renderSocSheet();
}

/* features/social.js */
runSocial2();

function socPendingCodeFromLink() {
  let code = '';
  try { code = localStorage.getItem('adam-friend-code') || ''; } catch (e) { code = ''; }
  if (!code || code === socMyCode) return;
  try { localStorage.removeItem('adam-friend-code'); } catch (e) { /* عادي */ }
  socTab = 'add';
  openSocSheet();
  const input = document.querySelector('#soc-body .soc-code-input');
  if (input) input.value = code;
}

/* ---------- الإضافة والموافقة ---------- */

async function socAddByCode(raw, msgEl) {
  const code = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 5) { msgEl.textContent = t('soc_code_bad'); return; }
  if (code === socMyCode) { msgEl.textContent = t('soc_code_self'); return; }
  if (socFriendships.length >= SOC_MAX_FRIENDS) { msgEl.textContent = t('soc_too_many'); return; }
  msgEl.textContent = t('soc_sending');
  let target = null;
  try {
    const snap = await getDoc(doc(db, 'friendCodes', code));
    target = snap.exists() ? snap.data() : null;
  } catch (e) { target = null; }
  if (!target || !target.email) { msgEl.textContent = t('soc_code_bad'); return; }
  const other = String(target.email).toLowerCase();
  const me = socMe();
  if (other === me) { msgEl.textContent = t('soc_code_self'); return; }
  const id = socPair(me, other);
  const existing = socFriendships.filter(function (f) { return f.id === id; })[0];
  if (existing) {
    /* هو كان باعتلي — يبقى الإضافة دي موافقة */
    if (existing.status === 'pending' && existing.to === me) { await socAccept(existing, msgEl); return; }
    msgEl.textContent = t('soc_already');
    return;
  }
  const pair = [me, other].sort();
  const now = new Date().toISOString();
  const data = { members: pair, a: pair[0], b: pair[1], from: me, to: other, fromName: socShortName(clientName), toName: target.name || '', status: 'pending', createdAt: now, updatedAt: now };
  try {
    await setDoc(doc(db, 'friendships', id), data);
    socFriendships.push(Object.assign({ id: id }, data));
    notify(other, 'friend_req', { target: 'friends', params: function () { return { name: data.fromName }; } });
    socFlash = fill('soc_sent', { name: target.name || '' });
    renderSocSheet();
  } catch (e) {
    msgEl.textContent = t('problem') + ((e && e.message) || '');
  }
}

async function socAccept(f, msgEl) {
  const next = socApproval ? 'review' : 'active';
  try {
    await updateDoc(doc(db, 'friendships', f.id), { status: next, updatedAt: new Date().toISOString(), toName: socShortName(clientName) });
    f.status = next;
    if (next === 'active') {
      notify(f.from, 'friend_ok', { target: 'friends', params: function () { return { name: socShortName(clientName) }; } });
      await socLoad();
    } else {
      notify(COACH_EMAIL, 'friend_review', { target: 'social_admin', params: function () { return { a: f.fromName || '', b: socShortName(clientName) }; } });
      socFlash = t('soc_wait_review');
      renderSocSheet();
    }
  } catch (e) {
    if (msgEl) msgEl.textContent = t('problem') + ((e && e.message) || '');
  }
}

async function socRemove(f) {
  try {
    await deleteDoc(doc(db, 'friendships', f.id));
    socFriendships = socFriendships.filter(function (x) { return x.id !== f.id; });
    delete socPubs[socOther(f)];
    stripViewer(db, socMe(), socOther(f));
    socSyncPub();
    renderSocSheet();
    renderSocBar();
  } catch (e) { /* عادي */ }
}

function renderSocBar() {
  const bar = document.getElementById('soc-bar');
  if (!bar) return;
  if (!socLoaded || !engIsSelf()) { bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');
  bar.innerHTML = '';
  const row = document.createElement('div');
  row.className = 'soc-row';

  /* أنا */
  const mine = document.createElement('button');
  mine.type = 'button';
  mine.className = 'soc-item me' + (socMyStories.length ? ' has' : '');
  const myAv = socAvatar(clientName, socMyStories.length ? 'ring seen' : '');
  if (!socMyStories.length) {
    const plus = document.createElement('i');
    plus.className = 'soc-plus';
    plus.textContent = '+';
    myAv.appendChild(plus);
  }
  const myLbl = document.createElement('small');
  myLbl.textContent = socMyStories.length ? t('soc_my_story') : t('soc_add_story');
  mine.append(myAv, myLbl);
  mine.addEventListener('click', function () {
    if (socMyStories.length) openStoryViewer([socMe()], 0);
    else openStoryComposer();
  });
  row.appendChild(mine);
  if (socMyStories.length) {
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'soc-item add-more';
    const av = socAvatar('+', 'plus-only');
    const lbl = document.createElement('small');
    lbl.textContent = t('soc_add_story');
    more.append(av, lbl);
    more.addEventListener('click', openStoryComposer);
    row.appendChild(more);
  }

  const owners = socStoryOwners();
  owners.forEach(function (email, idx) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'soc-item';
    const unseen = socStories.some(function (s) { return s.owner === email && !socSeenStories[s.id]; });
    const name = (socStories.filter(function (s) { return s.owner === email; })[0] || {}).name || (socPubs[email] || {}).name || '';
    const av = socAvatar(name, 'ring' + (unseen ? '' : ' seen'));
    const lbl = document.createElement('small');
    lbl.textContent = String(name).split(' ')[0];
    item.append(av, lbl);
    item.addEventListener('click', function () { openStoryViewer(owners, idx); });
    row.appendChild(item);
  });

  /* زرار الصحاب */
  const pendingIn = socFriendships.filter(function (f) { return f.status === 'pending' && f.to === socMe(); }).length;
  const friendsBtn = document.createElement('button');
  friendsBtn.type = 'button';
  friendsBtn.className = 'soc-item friends';
  const fAv = socAvatar('', 'friends-ic');
  fAv.innerHTML = glyph('users');
  if (pendingIn) {
    const dot = document.createElement('b');
    dot.className = 'soc-dot';
    dot.textContent = pendingIn;
    fAv.appendChild(dot);
  }
  const fLbl = document.createElement('small');
  fLbl.textContent = fill('soc_friends_n', { n: socActive().length });
  friendsBtn.append(fAv, fLbl);
  friendsBtn.addEventListener('click', function () { socTab = pendingIn ? 'friends' : socTab; openSocSheet(); });
  row.appendChild(friendsBtn);
  bar.appendChild(row);
}

function renderSocSheet() {
  const body = document.getElementById('soc-body');
  if (!body) return;
  body.innerHTML = '';
  const tabs = document.createElement('div');
  tabs.className = 'soc-tabs';
  [['feed', 'soc_tab_feed'], ['friends', 'soc_tab_friends'], ['rank', 'soc_tab_rank'], ['add', 'soc_tab_add']].forEach(function (tb) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'soc-tab' + (socTab === tb[0] ? ' on' : '');
    b.textContent = t(tb[1]);
    b.addEventListener('click', function () { socTab = tb[0]; renderSocSheet(); });
    tabs.appendChild(b);
  });
  body.appendChild(tabs);
  const msg = document.createElement('p');
  msg.className = 'message soc-msg';
  msg.id = 'soc-msg';

  if (socTab === 'add') renderSocAdd(body, msg);
  else if (socTab === 'rank') renderSocRank(body, Object.assign(feedCtx(), {
    mates: sqMateEmails,
    latest: function () { return latestFriendPost(feedCtx()); },
    invite: function () { socTab = 'add'; renderSocSheet(); }
  }));
  else if (socTab === 'feed') renderFeed(body, feedCtx());
  else { renderSocFriends(body, msg); renderBlocked(body, feedCtx()); }
  body.appendChild(msg);
  if (socFlash) { setStatusMessage(msg, socFlash, 'success'); socFlash = ''; }

  const safe = document.createElement('p');
  safe.className = 'soc-safe';
  safe.textContent = socApproval ? t('soc_safe_note_review') : t('soc_safe_note');
  body.appendChild(safe);
}

function feedCtx() {
  const friendsList = socActive().map(function (f) { const e = socOther(f); return { email: e, name: (socPubs[e] && socPubs[e].name) || socOtherName(f) }; });
  return {
    db: db, me: socMe(), lang: lang, name: socShortName(clientName || (currentProviderData && currentProviderData.name) || socMe().split('@')[0]),
    female: !currentProviderEmail && !!clientRecord && (clientRecord.gender === 'female' || clientRecord.gender === 'f'),
    friends: friendsList, storyOwners: socStoryOwners, myStories: function () { return socMyStories.length; },
    openStory: function (o) { const owners = socStoryOwners(); openStoryViewer(o === socMe() ? [o] : owners, o === socMe() ? 0 : Math.max(0, owners.indexOf(o))); },
    composeStory: openStoryComposer, avatar: socAvatar, menu: socMenu, report: socAskReport, toast: engToast,
    removeFriend: async function (email) { const f = socFriendships.filter(function (x) { return socOther(x) === email; })[0]; if (f) await socRemove(f); else renderSocSheet(); }
  };
}

function renderSocFriends(body, msg) {
  const me = socMe();
  /* تشجيع وصلني */
  const todayIn = socCheersIn.filter(function (c) { return c.day === todayStamp; });
  if (todayIn.length) {
    const box = document.createElement('div');
    box.className = 'soc-cheered';
    box.appendChild(document.createTextNode(t('soc_cheered_today') + ' '));
    todayIn.slice(0, 8).forEach(function (c, i) {
      const cheer = SOC_CHEERS.filter(function (x) { return x.type === c.type; })[0];
      if (i) box.appendChild(document.createTextNode(' · '));
      if (cheer) box.insertAdjacentHTML('beforeend', glyph(cheer.emoji) + ' ');
      box.appendChild(document.createTextNode(c.fromName || ''));
    });
    body.appendChild(box);
  }

  const incoming = socFriendships.filter(function (f) { return f.status === 'pending' && f.to === me; });
  if (incoming.length) {
    const h = document.createElement('h3');
    h.textContent = t('soc_incoming');
    body.appendChild(h);
    incoming.forEach(function (f) {
      const row = document.createElement('div');
      row.className = 'soc-req';
      row.append(socAvatar(f.fromName), Object.assign(document.createElement('span'), { className: 'soc-name', textContent: f.fromName || '' }));
      const yes = document.createElement('button');
      yes.type = 'button';
      yes.className = 'soc-yes';
      yes.textContent = t('soc_accept');
      yes.addEventListener('click', function () { socAccept(f, msg); });
      const no = document.createElement('button');
      no.type = 'button';
      no.className = 'soc-no';
      no.textContent = t('soc_decline');
      no.addEventListener('click', async function () {
        try { await deleteDoc(doc(db, 'friendships', f.id)); } catch (e) { /* عادي */ }
        socFriendships = socFriendships.filter(function (x) { return x.id !== f.id; });
        renderSocSheet(); renderSocBar();
      });
      row.append(yes, no);
      body.appendChild(row);
    });
  }

  const friends = socActive();
  const h2 = document.createElement('h3');
  h2.textContent = fill('soc_my_friends', { n: friends.length });
  body.appendChild(h2);
  if (!friends.length) {
    const empty = document.createElement('p');
    empty.className = 'soc-empty';
    empty.textContent = t('soc_empty');
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'soc-yes';
    go.textContent = t('soc_tab_add');
    go.addEventListener('click', function () { socTab = 'add'; renderSocSheet(); });
    body.append(empty, go);
  }
  friends.forEach(function (f) {
    const email = socOther(f);
    const pub = socPubs[email];
    const name = (pub && pub.name) || socOtherName(f);
    const row = document.createElement('div');
    row.className = 'soc-friend';
    const top = document.createElement('div');
    top.className = 'soc-friend-top';
    const info = document.createElement('div');
    info.className = 'soc-info';
    const nm = document.createElement('strong');
    nm.textContent = name;
    const meta = document.createElement('small');
    if (pub) {
      const lv = ENG_LEVELS[pub.level || 0] || ENG_LEVELS[0];
      meta.innerHTML = glyph(lv.icon, '', lv.color) + ' ';
      meta.appendChild(document.createTextNode(t('eng_lv_' + lv.id) + ' · '));
      meta.insertAdjacentHTML('beforeend', glyph('flame') + ' ');
      meta.appendChild(document.createTextNode((pub.streak || 0) + ' · '));
      meta.insertAdjacentHTML('beforeend', glyph('star') + ' ');
      meta.appendChild(document.createTextNode((pub.weekStart === engShift(todayStamp, -todayIndex) ? (pub.weekStars || 0) : 0) + '/7'));
    } else {
      meta.textContent = t('soc_no_pub');
    }
    info.append(nm, meta);
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'soc-more';
    more.textContent = '⋯';
    more.setAttribute('aria-label', t('soc_options'));
    more.addEventListener('click', function () {
      socMenu(name, [
        { label: t('soc_remove'), danger: true, run: function () { socConfirmRemove(f); } },
        { label: t('soc_report'), run: function () { socAskReport(email, ''); } }
      ]);
    });
    top.append(socAvatar(name), info, socMiniRings(pub), more);
    const cheers = document.createElement('div');
    cheers.className = 'soc-cheers';
    SOC_CHEERS.forEach(function (c) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'soc-cheer' + (socCheersOut[email + '|' + c.type + '|'] ? ' sent' : '');
      b.innerHTML = glyph(c.emoji);
      b.setAttribute('aria-label', t('soc_cheer_' + c.type));
      b.title = t('soc_cheer_' + c.type);
      b.addEventListener('click', function () { socCheer(email, c.type, '', b); });
      cheers.appendChild(b);
    });
    row.append(top, cheers);
    body.appendChild(row);
  });

  const waiting = socFriendships.filter(function (f) { return (f.status === 'pending' && f.from === me) || f.status === 'review'; });
  if (waiting.length) {
    const h3 = document.createElement('h3');
    h3.textContent = t('soc_waiting');
    body.appendChild(h3);
    waiting.forEach(function (f) {
      const row = document.createElement('div');
      row.className = 'soc-req waiting';
      const nm = document.createElement('span');
      nm.className = 'soc-name';
      nm.textContent = socOtherName(f);
      const st = document.createElement('small');
      st.textContent = f.status === 'review' ? t('soc_st_review') : t('soc_st_pending');
      row.append(socAvatar(socOtherName(f)), nm, st);
      if (f.from === me) {
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.className = 'soc-no';
        cancel.textContent = t('soc_cancel');
        cancel.addEventListener('click', async function () {
          try { await deleteDoc(doc(db, 'friendships', f.id)); } catch (e) { /* عادي */ }
          socFriendships = socFriendships.filter(function (x) { return x.id !== f.id; });
          renderSocSheet();
        });
        row.appendChild(cancel);
      }
      body.appendChild(row);
    });
  }
}
let engBonus = [];

/* features/admin-extras.js */
runAdminExtras1();

/* لوحة صاحب المنصة: المسابقات — في features/challenges-admin.js */
initChallengesAdmin({ approveRedemption, setDoc, addDoc, updateDoc, deleteDoc, db, t, fill, setStatusMessage, fillSportSelect, withLang, notify, scriptCall, engShift, socMenu, CHAL_METRICS, chalL, chalTargetText, getLang: function () { return lang; } });

/* لوحة صاحب المنصة: الجوايز والنقط والدعوات — في features/rewards-admin.js */
initBuilderView({ t, fill, coachScreen, dayNames: function () { return days(); }, getName: function () { return currentClientName; }, getWeek: function () { return coachWeek; }, getDay: function () { return coachDay; }, setDay: function (i) { saveCurrentDay(); coachDay = i; coachSession = 0; showCoachDay(); }, getNutrition: function () { return coachNutrition; }, getNutDay: function () { return nutDay; }, setNutDay: function (i) { nutDay = i; showNutrition(); }, getRehab: function () { return coachRehab; }, thumbSrc, exerciseName: exerciseDisplayName, foodName: foodDisplayName, foodById, bodyPartName });
initClientFile({ getDoc, doc, db, sqL, fill, t, coachScreen, goalName, getBasics: function () { return coachBasicsData; }, getWeek: function () { return coachWeek; }, dayCount, fetchReports: fetchStaffInjuryReports });
initProServices({ getDoc, updateDoc, doc, db, t, fill, problemText, setStatusMessage, getData: function () { return currentProviderData; }, getEmail: function () { return currentProviderEmail; }, isAdmin: isFullAdminAccount });
initRewardsAdmin({ addDoc, updateDoc, deleteDoc, db, t, fill, setStatusMessage, notify, chalL, giveBonus });

/* ============================================================
   فريق الإنبودي: صوّر الورقة ← الأرقام تتملى ← بعد الحفظ تحليل
   بيوصل للعميل ولأخصائي التغذية والمدرب
   ============================================================ */

let ibAiExtra = null;

function ibClearAi() {
  ibAiExtra = null;
  const box = document.getElementById('ib-ai-extra');
  if (box) { box.innerHTML = ''; box.classList.add('hidden'); }
}

(function () {
  const btn = document.getElementById('ib-ai-btn');
  const input = document.getElementById('ib-ai-file');
  if (!btn || !input) return;
  btn.addEventListener('click', function () { input.value = ''; input.click(); });
  input.addEventListener('change', async function () {
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > MAX_SOURCE_BYTES) { ibMessage.textContent = t('image_too_big'); return; }
    if (!(await askAiConsent(true))) { ibMessage.textContent = lang === 'en' ? 'You can type the numbers yourself below.' : 'يمكنك كتابة الأرقام بنفسك في الحقول التالية.'; return; }
    btn.disabled = true;
    ibMessage.textContent = t('ib_ai_reading');
    try {
      /* نسخة صغيرة تتحفظ مع القياس، ونسخة أوضح للقراية بس */
      ibPickedImage = await compressImage(file, IMAGE_MAX_SIDE, 0.7);
      ibPreview.src = ibPickedImage;
      ibPreviewBox.classList.remove('hidden');
      const big = await compressImage(file, 1600, 0.85);
      const res = await scriptCall('ib_read', { email: progressTargetEmail, image: String(big).split(',')[1] || '', mime: 'image/jpeg' });
      if (!res || !res.ok) throw new Error((res && res.error) || '—');
      const v = res.values || {};
      if (!v.isInbody) {
        setStatusMessage(ibMessage, t('ib_ai_not_sheet') + (v.notes ? ' — ' + v.notes : ''), 'warning');
      } else {
        const put = function (el, val) { if (val !== null && val !== undefined && val !== '') el.value = val; };
        if (v.date) setIbDate(v.date);
        put(ibWeightInput, v.weight);
        put(ibBodyfatInput, v.bodyFat);
        put(ibMuscleInput, v.muscleMass);
        put(ibVisceralInput, v.visceralFat);
        put(ibWaterInput, v.bodyWater);
        ibAiExtra = {};
        IB_EXTRA_KEYS.forEach(function (k) { if (v[k[0]] !== null && v[k[0]] !== undefined) ibAiExtra[k[0]] = v[k[0]]; });
        if (!Object.keys(ibAiExtra).length) ibAiExtra = null;
        const box = document.getElementById('ib-ai-extra');
        box.innerHTML = '';
        if (ibAiExtra) { box.appendChild(ibExtraChips(ibAiExtra)); box.classList.remove('hidden'); }
        setStatusMessage(ibMessage, t('ib_ai_done') + (v.notes ? ' — ' + v.notes : ''), 'success');
      }
    } catch (error) {
      ibMessage.textContent = t('ib_ai_failed') + ' ' + ((error && error.message) || '');
    }
    btn.disabled = false;
  });
})();

/* ============================================================
   الأكل اللي العميل بيحبه ومابيحبهوش
   clients.foodLikes / foodDislikes = [{ id, name }]  (id فاضي = أكلة مكتوبة بإيده)
   بيظهر لأخصائي التغذية، وبيتعلّم في قايمة الأكل، والمستشار بيبني عليه
   ============================================================ */

let obFoodLikes = [];
let obFoodDislikes = [];

function renderObFoodPrefs() {
  foodPrefWidget('ob-food-likes', function () { return obFoodLikes; }, function (l) { obFoodLikes = l; });
  foodPrefWidget('ob-food-dislikes', function () { return obFoodDislikes; }, function (l) { obFoodDislikes = l; });
}

/* features/admin-extras.js */
runAdminExtras2();

/* المدى الطبيعي التقريبي (AAOS) — مرجع للمقارنة بس */
const PH_ROM = [
  ['sh_flex', 'الكتف — ثني', 'Shoulder flexion', 180], ['sh_ext', 'الكتف — مد', 'Shoulder extension', 60],
  ['sh_abd', 'الكتف — تبعيد', 'Shoulder abduction', 180], ['sh_er', 'الكتف — دوران خارجي', 'Shoulder external rotation', 90],
  ['sh_ir', 'الكتف — دوران داخلي', 'Shoulder internal rotation', 70], ['el_flex', 'الكوع — ثني', 'Elbow flexion', 150],
  ['wr_flex', 'الرسغ — ثني', 'Wrist flexion', 80], ['wr_ext', 'الرسغ — مد', 'Wrist extension', 70],
  ['hip_flex', 'الحوض — ثني', 'Hip flexion', 120], ['hip_ext', 'الحوض — مد', 'Hip extension', 30],
  ['hip_abd', 'الحوض — تبعيد', 'Hip abduction', 45], ['hip_ir', 'الحوض — دوران داخلي', 'Hip internal rotation', 45],
  ['hip_er', 'الحوض — دوران خارجي', 'Hip external rotation', 45], ['kn_flex', 'الركبة — ثني', 'Knee flexion', 135],
  ['kn_ext', 'الركبة — نقص المد (°)', 'Knee extension lag (°)', 0], ['an_df', 'الكاحل — ثني لفوق', 'Ankle dorsiflexion', 20],
  ['an_pf', 'الكاحل — ثني أخمصي', 'Ankle plantarflexion', 50], ['cx_flex', 'الرقبة — ثني', 'Cervical flexion', 50],
  ['cx_ext', 'الرقبة — مد', 'Cervical extension', 60], ['cx_rot', 'الرقبة — لفّ', 'Cervical rotation', 80],
  ['lx_flex', 'أسفل الظهر — ثني', 'Lumbar flexion', 60], ['lx_ext', 'أسفل الظهر — مد', 'Lumbar extension', 25]
];

let coachPhysio = physioBlank();
let clientPhysio = physioBlank();
let phSessionDraft = null;

function physioReset() {
  coachPhysio = physioBlank();
  phSessionDraft = null;
}

async function physioLoadCoach(email) {
  physioReset();
  try {
    const snap = await getDoc(doc(db, 'physio', email));
    coachPhysio = normalizePhysio(snap.exists() ? snap.data() : null);
  } catch (error) {
    coachPhysio = physioBlank();
  }
  /* الأجهزة كانت بتتحفظ جوه التأهيل قبل الفصل — بننقلها أول مرة */
  if (!coachPhysio.modalities.length && coachRehab && Array.isArray(coachRehab.modalities) && coachRehab.modalities.length) {
    coachPhysio.modalities = coachRehab.modalities.slice();
  }
}

async function physioLoadClient(email) {
  try {
    const snap = await getDoc(doc(db, 'physio', email));
    clientPhysio = normalizePhysio(snap.exists() ? snap.data() : null);
  } catch (error) {
    clientPhysio = physioBlank();
  }
}

/* features/season-plan.js */
runSeasonPlan1();

function renderPhSessionForm() {
  const form = document.getElementById('ph-session-form');
  if (!form) return;
  form.innerHTML = '';
  form.classList.toggle('hidden', !phSessionDraft);
  if (!phSessionDraft) return;
  const d = phSessionDraft;

  const date = document.createElement('input');
  date.type = 'date';
  date.value = d.date;
  date.oninput = function () { d.date = date.value; };
  form.appendChild(phEl('label', 'field-label', t('ph_date')));
  form.appendChild(date);

  if (coachPhysio.modalities.length) {
    form.appendChild(phEl('label', 'field-label', t('ph_devices_used')));
    const wrap = phEl('div', 'ph-chips');
    coachPhysio.modalities.forEach(function (m) {
      const chip = phEl('button', 'mod-chip' + (d.modalities.indexOf(m.protocolId) !== -1 ? ' on' : ''), phProtoName(m.protocolId));
      chip.type = 'button';
      chip.addEventListener('click', function () {
        const at = d.modalities.indexOf(m.protocolId);
        if (at === -1) d.modalities.push(m.protocolId); else d.modalities.splice(at, 1);
        chip.classList.toggle('on', at === -1);
      });
      wrap.appendChild(chip);
    });
    form.appendChild(wrap);
  }

  form.appendChild(phEl('label', 'field-label', t('ph_manual_title')));
  const manual = phEl('div', 'ph-chips');
  PH_MANUAL.forEach(function (k) {
    const chip = phEl('button', 'mod-chip' + (d.manual.indexOf(k) !== -1 ? ' on' : ''), t('ph_manual_' + k));
    chip.type = 'button';
    chip.addEventListener('click', function () {
      const at = d.manual.indexOf(k);
      if (at === -1) d.manual.push(k); else d.manual.splice(at, 1);
      chip.classList.toggle('on', at === -1);
    });
    manual.appendChild(chip);
  });
  form.appendChild(manual);

  const pains = phEl('div', 'row');
  [['painBefore', 'ph_pain_before'], ['painAfter', 'ph_pain_after']].forEach(function (pair) {
    const w = phEl('div');
    w.appendChild(phEl('label', 'field-label', t(pair[1])));
    w.appendChild(phSelect(phPainOptions(), d[pair[0]], function (v) { d[pair[0]] = v === '' ? '' : phNum(v, 0, 10); }));
    pains.appendChild(w);
  });
  form.appendChild(pains);

  const notes = document.createElement('textarea');
  notes.rows = 2;
  notes.maxLength = 400;
  notes.placeholder = t('ph_session_notes_ph');
  notes.value = d.notes;
  notes.oninput = function () { d.notes = notes.value; };
  form.appendChild(notes);

  const actions = phEl('div', 'row');
  const save = phEl('button', '', t('ph_session_save'));
  save.type = 'button';
  save.id = 'ph-session-save';
  save.addEventListener('click', async function () {
    if (!physioCanEdit()) return;
    if (!d.date) d.date = phToday();
    d.id = 's' + Date.now();
    d.by = currentProviderEmail || '';
    coachPhysio.sessions.unshift(d);
    coachPhysio.sessions.sort(function (x, y) { return String(y.date).localeCompare(String(x.date)); });
    phSessionDraft = null;
    renderPhSessions();
    renderPhProgress();
    await physioPersist(true);
  });
  const cancel = phEl('button', 'secondary', t('ph_cancel'));
  cancel.type = 'button';
  cancel.addEventListener('click', function () { phSessionDraft = null; renderPhSessionForm(); });
  actions.appendChild(save);
  actions.appendChild(cancel);
  form.appendChild(actions);
}

document.getElementById('ph-session-add').addEventListener('click', function () {
  if (!physioCanEdit()) return;
  phSessionDraft = { id: '', date: phToday(), modalities: [], manual: [], painBefore: '', painAfter: '', notes: '', by: '' };
  renderPhSessionForm();
});

/* features/season-plan.js */
runSeasonPlan2();


/* ============================================================
   مكان الشغل على الخريطة + «الأقرب ليا»
   ------------------------------------------------------------
   المتخصص بيلزق لينك جوجل ماب أو يدوس «حدد مكاني» وهو في الجيم
   أو العيادة. بنحفظ اللينك (لو من جوجل/أبل ماب بس) والإحداثيات.
   العميل بيشوف «افتح على الخريطة» والمسافة، ويقدر يرتّب المتخصصين
   بالأقرب ليه — مكانه بيفضل على جهازه، مابيتحفظش ولا بيتبعت.
   ============================================================ */

let pwMapState = { url: '', lat: null, lng: null };
let teamNear = null;

function pwMapFill(data) {
  const input = document.getElementById('pw-map');
  if (!input) return;
  const lat = data.workLat === null || data.workLat === undefined ? null : Number(data.workLat);
  const lng = data.workLng === null || data.workLng === undefined ? null : Number(data.workLng);
  const okCoords = lat !== null && lng !== null && pwValidCoords(lat, lng);
  pwMapState = { url: typeof data.workMapUrl === 'string' ? data.workMapUrl : '', lat: okCoords ? lat : null, lng: okCoords ? lng : null };
  input.value = pwMapState.url || (okCoords ? lat.toFixed(5) + ', ' + lng.toFixed(5) : '');
  pwMapPaint();
}

(function wirePwMap() {
  const input = document.getElementById('pw-map');
  if (!input) return;
  input.addEventListener('input', function () {
    const parsed = pwParseMap(input.value);
    if (!parsed.ok) {
      pwMapState = { url: '', lat: null, lng: null };
      pwMapStatus('pw_map_bad', 'warn');
      document.getElementById('pw-map-clear').classList.remove('hidden');
      return;
    }
    pwMapState = { url: parsed.url, lat: parsed.lat, lng: parsed.lng };
    pwMapPaint();
  });
  document.getElementById('pw-locate-btn').addEventListener('click', function () {
    if (!navigator.geolocation) { pwMapStatus('pw_locate_fail', 'warn'); return; }
    pwMapStatus('pw_locating', '');
    navigator.geolocation.getCurrentPosition(function (pos) {
      const la = Math.round(pos.coords.latitude * 1e5) / 1e5, ln = Math.round(pos.coords.longitude * 1e5) / 1e5;
      pwMapState = { url: '', lat: la, lng: ln };
      input.value = la.toFixed(5) + ', ' + ln.toFixed(5);
      pwMapPaint();
    }, function () { pwMapStatus('pw_locate_fail', 'warn'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
  document.getElementById('pw-map-clear').addEventListener('click', function () {
    pwMapState = { url: '', lat: null, lng: null };
    input.value = '';
    pwMapPaint();
  });
})();

(function wireTeamNear() {
  const btn = document.getElementById('team-near-btn');
  if (!btn) return;
  const msg = document.getElementById('team-near-msg');
  const setLabel = function (key, icon) {
    btn.innerHTML = '';
    btn.append(glyphEl(icon, 'glyph-slot'), document.createTextNode(' ' + t(key)));
  };
  btn.addEventListener('click', function () {
    if (teamNear) {
      teamNear = null;
      setLabel('near_btn', 'pin');
      btn.classList.remove('on');
      msg.textContent = '';
      renderTeamPicker();
      return;
    }
    if (!navigator.geolocation) { msg.textContent = t('near_fail'); return; }
    msg.textContent = t('pw_locating');
    navigator.geolocation.getCurrentPosition(function (pos) {
      teamNear = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setLabel('near_btn_off', 'compass');
      btn.classList.add('on');
      const withMap = teamProviders.filter(function (p) { return !!providerCoords(p); }).length;
      msg.textContent = withMap ? t('near_on') : t('near_none');
      renderTeamPicker();
    }, function () { msg.textContent = t('near_fail'); }, { timeout: 15000, maximumAge: 300000 });
  });
})();


/* الجولة التعريفية في features/tour.js */
initLoad({
  getLang: function () { return lang; },
  ownEmail: function () { return clientEmail; },
  exercise: function (id) { return libraryEntryById(id); },
  muscleName: muscleName,
  sex: function (email) {
    const c = email === clientEmail ? clientRecord : (clientsAll || []).filter(function (x) { return x.email === email; })[0];
    return (c && c.gender) || '';
  },
  removeKey: function () { return deleteField(); },
  /* من غير await: بدون إنترنت الوعد مابيخلصش لحد ما الاتصال يرجع */
  save: function (email, patch) { setDoc(doc(db, 'progress', email), patch, { merge: true }).catch(function (error) { console.warn('loadLog', error); }); }
});

initTour({ t, TEXT, getLang: function () { return lang; } });


/* حكاية ADAM في features/story.js */
initStory({
  t,
  getLang: function () { return lang; },
  getProviderEmail: function () { return currentProviderEmail; },
  getClientEmail: function () { return clientEmail; }
});

/* features/season-plan.js */
runSeasonPlan3();
let planCurrent = null;     /* المخطط المفتوح */
let planCtx = null;         /* { kind: 'client'|'squad', id, name, lead, docId, returnScreen } */
let planDirty = false;
let planSel = { w: -1 };    /* الأسبوع المختار في الرسمة */

async function planSave() {
  if (!planCurrent || !planCtx || !planCtx.lead) return false;
  const msg = document.getElementById('plan-msg');
  const body = Object.assign({}, planCurrent, {
    ownerKind: planCtx.kind,
    clientEmail: planCtx.kind === 'client' ? planCtx.id : '',
    squadId: planCtx.kind === 'squad' ? planCtx.id : '',
    leadEmail: planCtx.kind === 'squad' ? (planCtx.leadEmail || '') : '',
    viewers: planCtx.viewers || [],
    updatedAt: new Date().toISOString(),
    updatedBy: currentProviderEmail || ''
  });
  if (docTooBig(body, msg)) return false;
  msg.className = 'message';
  msg.textContent = t('saving');
  try {
    await setDoc(doc(db, 'seasonPlans', planCtx.docId), body);
    planDirty = false;
    setStatusMessage(msg, t('plan_saved'), 'success');
    paintPlanSaveBar();
    if (planCtx.kind === 'squad' && squadCurrent && squadCurrent.id === planCtx.id) {
      squadPlan = planCurrent;
      notify(squadCurrent.members || [], 'squad_session', { target: 'squad', about: squadCurrent.id, aboutName: squadCurrent.name, params: function () { return { name: squadCurrent.name }; } });
    }
    return true;
  } catch (error) {
    msg.className = 'message error';
    msg.textContent = problemText(error);
    return false;
  }
}

function planTouch() {
  planDirty = true;
  paintPlanSaveBar();
}

/* ---------- فتح الشاشة ---------- */

async function openPlan(ctx) {
  planCtx = Object.assign({ returnScreen: null }, ctx);
  planCtx.docId = planDocId(ctx.kind, ctx.id);
  planSel = { w: -1 };
  const msg = document.getElementById('plan-msg');
  document.getElementById('plan-body').innerHTML = '';
  msg.className = 'message';
  msg.textContent = t('loading');
  showScreen(document.getElementById('plan-screen'));
  document.getElementById('plan-for').textContent = fill(ctx.kind === 'squad' ? 'plan_for_squad' : 'plan_for_client', { name: ctx.name || ctx.id });
  await ensureExtraLibrary();
  const saved = await planFetch(planCtx.docId);
  planCurrent = saved || planEmpty(todayStamp);
  if (!planCurrent.sessions) planCurrent.sessions = {};
  if (!saved) planAlignStart(planCurrent);
  if (!planCurrent.sport && ctx.sport) planCurrent.sport = ctx.sport;
  planDirty = false;
  msg.textContent = saved ? '' : t('plan_new_hint');
  const loc = planLocate(planCurrent);
  if (loc && loc.entry) planSel.w = loc.entry.n;
  renderPlan();
}

document.getElementById('plan-back-btn').addEventListener('click', function () {
  if (planDirty && planCtx && planCtx.lead && !window.confirm(t('plan_leave_unsaved'))) return;
  planDirty = false;
  navBack(function () {
    if (planCtx && planCtx.returnScreen) showScreen(planCtx.returnScreen);
  });
});

/* طباعة وتصدير خطة التدريب (موسم / أسبوع / وحدة) — في features/plan-print.js */
initPlanPrint({ t, fill, days, daysShort, pv, planDef, planPeriodType, planWeekTypeInfo, planLoadLevel, planItemName, planBasisText, planTouch, planEl, planInput, planChips, planSelectFree, planLoadSlider, planSheetOpen, planSheetClose, openPlanDay, planGroupLabel, planGroupSummary, planPushWeekToClient, getLang: function () { return lang; }, getPlanCurrent: function () { return planCurrent; }, getPlanCtx: function () { return planCtx; }, getPlanSel: function () { return planSel; } });

/* features/season-plan.js */
runSeasonPlan4();

function openPlanSession(key, focusIdx) {
  const s = planCurrent.sessions[key];
  if (!s) return;
  if (!Array.isArray(s.items)) s.items = [];
  if (!Array.isArray(s.components)) s.components = [];
  const body = planSheetOpen(pv(s.title) || t('plan_session'));
  body.classList.add('plan-sess');
  const g = planEl('div', 'plan-grid2');
  const tl = planEl('label', 'plan-field', t('plan_f_session_title'));
  tl.appendChild(planInput(s.title, function (v) { s.title = v; }));
  const du = planEl('label', 'plan-field', t('plan_f_duration'));
  du.appendChild(planInput(s.duration, function (v) { s.duration = v; }, { type: 'number' }));
  g.append(tl, du);
  body.appendChild(g);
  const gl = planEl('label', 'plan-field', t('plan_f_session_goal'));
  gl.appendChild(planInput(s.goal, function (v) { s.goal = v; }, { area: true }));
  body.appendChild(gl);
  const rp = planEl('label', 'plan-field', t('plan_f_rpe'));
  rp.appendChild(planLoadSlider(s.rpe, function (v) { s.rpe = v; }));
  body.appendChild(rp);
  body.appendChild(planEl('div', 'plan-sub', t('plan_f_components')));
  body.appendChild(planChips(s.components, function (l) { s.components = l; }));

  body.appendChild(planEl('h3', 'plan-h', fill('plan_items_n', { n: s.items.length })));
  planNormalizeGroups(s);
  if (Object.keys(s.groups || {}).length || planCtx.lead) body.appendChild(planGroupsEditor(s, key));
  const items = planEl('div', 'plan-items');
  s.items.forEach(function (it, i) { items.appendChild(planItemCard(s, it, i, key, focusIdx === i)); });
  body.appendChild(items);

  if (planCtx.lead) {
    const adds = planEl('div', 'plan-add-row');
    const fromLib = planEl('button', '', t('plan_add_from_lib'));
    fromLib.type = 'button';
    fromLib.addEventListener('click', function () { planReplaceIdx = -1; planPendingKind = ''; planOpenLibrary(key); });
    adds.appendChild(fromLib);
    PLAN_ITEM_KINDS.forEach(function (k) {
      const b = planEl('button', 'secondary', '+ ' + k[lang]);
      b.type = 'button';
      b.addEventListener('click', function () { planPickKind(s, key, k); });
      adds.appendChild(b);
    });
    const blank = planEl('button', 'link', lang === 'ar' ? '+ تمرين فاضي (أكتبه بنفسي)' : '+ Blank item (type my own)');
    blank.type = 'button';
    blank.addEventListener('click', function () { planAddBlank(s, key, 'strength'); });
    adds.appendChild(blank);
    body.appendChild(adds);
    const delS = planEl('button', 'link sq-del', t('plan_del_session'));
    delS.type = 'button';
    delS.addEventListener('click', function () {
      if (!window.confirm(t('plan_del_confirm'))) return;
      delete planCurrent.sessions[key];
      planWeeksFlat(planCurrent).forEach(function (e) { e.week.days = e.week.days.map(function (k) { return k === key ? '' : k; }); });
      planTouch();
      planSheetClose();
      renderPlan();
    });
    body.appendChild(delS);
  }
}

function planItemCard(s, it, i, key, open) {
  const card = planEl('details', 'plan-item');
  if (open) card.open = true;
  const sum = planEl('summary', 'plan-item-sum');
  const media = planItemMedia(it);
  if (media) { const img = document.createElement('img'); img.src = media; img.alt = ''; img.loading = 'lazy'; sum.appendChild(img); }
  const txt = planEl('div', 'plan-item-txt');
  const kind = planDef(PLAN_ITEM_KINDS, it.kind);
  txt.appendChild(planEl('strong', '', planItemName(it) || t('plan_unnamed')));
  txt.appendChild(planEl('span', 'plan-item-line', planItemLine(it)));
  const tags = planEl('span', 'plan-item-tags');
  if (kind) tags.appendChild(planEl('i', '', kind[lang]));
  if (it.component) tags.appendChild(planEl('i', 'comp', planCompName(it.component)));
  const gl = planGroupLabel(s, it);
  if (gl) { const gi = planEl('i', 'grp', gl); gi.title = planGroupSummary(s, it.grp); tags.appendChild(gi); }
  txt.appendChild(tags);
  if (pv(it.purpose)) txt.appendChild(planEl('span', 'plan-item-purpose', t('plan_purpose') + ': ' + pv(it.purpose)));
  sum.appendChild(txt);
  card.appendChild(sum);
  if (!planCtx.lead) {
    if (pv(it.note)) card.appendChild(planEl('p', 'hint-text', pv(it.note)));
    return card;
  }

  const ed = planEl('div', 'plan-item-ed');
  /* شوف التمرين / استبدله / كرّره */
  const arL = lang === 'ar';
  const qa = planEl('div', 'plan-item-qa');
  if (it.libId && media) {
    const big = document.createElement('img');
    big.src = media; big.alt = ''; big.className = 'plan-item-big'; big.style.display = 'none';
    const see = planEl('button', 'secondary', arL ? 'اعرض التمرين' : 'View exercise');
    see.type = 'button';
    see.addEventListener('click', function () { const on = big.style.display === 'none'; big.style.display = on ? '' : 'none'; see.textContent = on ? (arL ? 'اخفي التمرين' : 'Hide') : (arL ? 'اعرض التمرين' : 'View exercise'); });
    qa.appendChild(see);
    ed.appendChild(big);
  }
  const repBtn = planEl('button', 'secondary', arL ? 'استبدل بتمرين آخر' : 'Replace exercise');
  repBtn.type = 'button';
  repBtn.addEventListener('click', function () { planReplaceIdx = i; planPendingKind = ''; planOpenLibrary(key); });
  qa.append(repBtn);
  ed.insertBefore(qa, ed.firstChild);
  const gsel = document.createElement('select');
  const g0 = document.createElement('option'); g0.value = ''; g0.textContent = arL ? 'دون مجموعة' : 'No group'; gsel.appendChild(g0);
  Object.keys(s.groups || {}).forEach(function (L) { const o = document.createElement('option'); o.value = L; o.textContent = planGroupSummary(s, L); gsel.appendChild(o); });
  const gn = document.createElement('option'); gn.value = '__new'; gn.textContent = arL ? '+ مجموعة جديدة (سوبر سيت / دايرة / محطات)' : '+ New group (superset / circuit / stations)'; gsel.appendChild(gn);
  gsel.value = it.grp || '';
  gsel.addEventListener('change', function () {
    if (gsel.value === '__new') {
      if (!s.groups) s.groups = {};
      const L = PLAN_GROUP_LETTERS.filter(function (x) { return !s.groups[x]; })[0] || 'Z';
      s.groups[L] = { type: 'superset', rounds: 3, rest: '90s' };
      it.grp = L;
    } else if (gsel.value) it.grp = gsel.value; else delete it.grp;
    planNormalizeGroups(s);
    planTouch();
    openPlanSession(key, s.items.indexOf(it));
  });
  const gwrap = planEl('label', 'plan-field', arL ? 'المجموعة' : 'Group');
  gwrap.appendChild(gsel);
  ed.appendChild(gwrap);
  const k1 = planEl('label', 'plan-field', t('plan_f_kind'));
  k1.appendChild(planSelect(PLAN_ITEM_KINDS, it.kind, function (v) { it.kind = v; openPlanSession(key, i); }));
  ed.appendChild(k1);
  const nm = planEl('label', 'plan-field', it.libId ? t('plan_f_name_override') : t('plan_f_name'));
  nm.appendChild(planInput(it.name, function (v) { it.name = v; }, { ph: it.libId ? planItemName(Object.assign({}, it, { name: '' })) : '' }));
  ed.appendChild(nm);

  const fields = (kind ? kind.fields : ['sets', 'reps', 'rest']);
  const grid = planEl('div', 'plan-grid3');
  const addF = function (f, label, opts) {
    const l = planEl('label', 'plan-field', label);
    l.appendChild(planInput(it[f], function (v) { if (f === 'sets') it[f] = Number(v) || 1; else it[f] = v; }, opts || {}));
    grid.appendChild(l);
    return l;
  };
  if (fields.indexOf('sets') !== -1) addF('sets', t('plan_f_sets'), { type: 'number' });
  if (fields.indexOf('reps') !== -1) addF('reps', t('plan_f_reps'));
  let distLab = null;
  if (fields.indexOf('distance') !== -1) distLab = addF('distance', t('plan_f_distance'));
  if (fields.indexOf('time') !== -1) addF('time', t('plan_f_time'), { ph: '7.2s / 1:05' });
  if (fields.indexOf('duration') !== -1) addF('duration', t('plan_f_dur'), { ph: '20min' });
  if (fields.indexOf('tempo') !== -1) addF('tempo', t('ex_tempo'), { ph: '3-1-X-0' });
  if (fields.indexOf('rest') !== -1) addF('rest', t('ex_rest'), { ph: '2min' });
  if (fields.indexOf('setRest') !== -1) addF('setRest', t('plan_set_rest'), { ph: '6min' });
  ed.appendChild(grid);

  /* مسافات جاهزة: مضمار أو حمام */
  if (distLab && (it.kind === 'run' || it.kind === 'swim')) {
    const chips = planEl('div', 'plan-dist');
    (it.kind === 'swim' ? SWIM_DISTANCES : TRACK_DISTANCES).forEach(function (dd) {
      const c = planEl('button', 'plan-chip' + (it.distance === dd ? ' on' : ''), dd);
      c.type = 'button';
      c.addEventListener('click', function () { it.distance = dd; planTouch(); openPlanSession(key, i); });
      chips.appendChild(c);
    });
    ed.appendChild(chips);
  }

  if (fields.indexOf('intensity') !== -1) {
    const g2 = planEl('div', 'plan-grid2');
    const il = planEl('label', 'plan-field', t('plan_f_intensity'));
    il.appendChild(planInput(it.intensity, function (v) { it.intensity = v; }, { ph: '85 / 8 / Z2' }));
    const bl = planEl('label', 'plan-field', t('plan_f_basis'));
    bl.appendChild(planSelect(PLAN_BASES, it.basis, function (v) { it.basis = v; }, '—'));
    g2.append(il, bl);
    ed.appendChild(g2);
  }
  const g3 = planEl('div', 'plan-grid2');
  if (fields.indexOf('restType') !== -1) {
    const rl = planEl('label', 'plan-field', t('plan_f_rest_type'));
    rl.appendChild(planSelect(PLAN_REST_TYPES, it.restType, function (v) { it.restType = v; }, '—'));
    g3.appendChild(rl);
  }
  if (fields.indexOf('stroke') !== -1) {
    const sl = planEl('label', 'plan-field', t('plan_f_stroke'));
    sl.appendChild(planSelect(PLAN_STROKES, it.stroke, function (v) { it.stroke = v; }, '—'));
    g3.appendChild(sl);
  }
  if (fields.indexOf('format') !== -1) {
    const fl = planEl('label', 'plan-field', t('plan_f_format'));
    fl.appendChild(planSelect(PLAN_WOD_FORMATS, it.format, function (v) { it.format = v; }, '—'));
    g3.appendChild(fl);
  }
  const cl = planEl('label', 'plan-field', t('plan_f_component'));
  cl.appendChild(planSelect(PLAN_COMPONENTS, it.component, function (v) { it.component = v; }, '—'));
  g3.appendChild(cl);
  ed.appendChild(g3);
  const pl = planEl('label', 'plan-field', t('plan_f_purpose'));
  pl.appendChild(planInput(it.purpose, function (v) { it.purpose = v; }, { area: true, ph: t('plan_purpose_ph') }));
  ed.appendChild(pl);
  const nl = planEl('label', 'plan-field', t('plan_f_note'));
  nl.appendChild(planInput(it.note, function (v) { it.note = v; }, { ph: t('plan_note_ph') }));
  ed.appendChild(nl);

  const acts = planEl('div', 'plan-row-acts');
  const up = planEl('button', 'link', t('plan_up'));
  up.type = 'button';
  up.addEventListener('click', function () { if (i > 0) { s.items.splice(i - 1, 0, s.items.splice(i, 1)[0]); planTouch(); openPlanSession(key, i - 1); } });
  const down = planEl('button', 'link', t('plan_down'));
  down.type = 'button';
  down.addEventListener('click', function () { if (i < s.items.length - 1) { s.items.splice(i + 1, 0, s.items.splice(i, 1)[0]); planTouch(); openPlanSession(key, i + 1); } });
  const dup = planEl('button', 'link', t('plan_dup'));
  dup.type = 'button';
  dup.addEventListener('click', function () { s.items.splice(i + 1, 0, JSON.parse(JSON.stringify(it))); planTouch(); openPlanSession(key, i + 1); });
  const del = planEl('button', 'link sq-del', t('plan_remove'));
  del.type = 'button';
  del.addEventListener('click', function () { s.items.splice(i, 1); planTouch(); openPlanSession(key, null); });
  acts.append(up, down, dup, del);
  ed.appendChild(acts);
  card.appendChild(ed);
  return card;
}

/* ---------- إضافة تمرين من المكتبة ---------- */

let planLibTarget = '';
let planReplaceIdx = -1;
let planPendingKind = '';

/* features/season-plan.js */
runSeasonPlan5();

function planPickKind(s, key, k) {
  if (PLAN_KIND_PRESETS[k.id]) { planOpenPresets(s, key, k); return; }
  const group = PLAN_KIND_LIB[k.id];
  if (!group) { planAddBlank(s, key, k.id); return; }
  planReplaceIdx = -1;
  planPendingKind = k.id;
  planOpenLibrary(key, group);
}

function planOpenPresets(s, key, k) {
  const list = PLAN_KIND_PRESETS[k.id];
  const body = planSheetOpen(k[lang]);
  const ar = lang === 'ar';
  body.appendChild(planEl('p', 'hint-text', ar ? 'اختر تمرينًا جاهزًا يُضاف مباشرة، ويمكنك تعديل أرقامه بعد ذلك.' : 'Pick a ready item; it is added right away and you can edit the numbers after.'));
  list.forEach(function (pr) {
    const row = planEl('button', 'secondary plan-preset', '');
    row.type = 'button';
    row.style.cssText = 'display:block;width:100%;text-align:start;margin:6px 0';
    const line = planItemLine(Object.assign({ kind: k.id }, pr));
    row.appendChild(planEl('strong', '', ar ? pr.ar : pr.en));
    row.appendChild(planEl('span', 'plan-item-line', line));
    row.addEventListener('click', function () {
      const it = { kind: k.id, name: ar ? pr.ar : pr.en };
      ['sets', 'reps', 'distance', 'duration', 'stroke', 'rest', 'intensity', 'basis'].forEach(function (f) { if (pr[f] !== undefined && pr[f] !== '') it[f] = pr[f]; });
      s.items.push(it);
      planTouch();
      planSheetClose();
      openPlanSession(key, s.items.length - 1);
    });
    body.appendChild(row);
  });
  const lib = planEl('button', 'link', ar ? 'أو اختر من مكتبة التمارين' : 'Or pick from the exercise library');
  lib.type = 'button';
  lib.addEventListener('click', function () { planReplaceIdx = -1; planPendingKind = k.id; planOpenLibrary(key, k.id === 'run' ? 'speed' : (k.id === 'timed' ? 'conditioning' : '')); });
  body.appendChild(lib);
  const blank = planEl('button', 'link', ar ? 'أو تمرين فاضي أكتبه بنفسي' : 'Or a blank item');
  blank.type = 'button';
  blank.addEventListener('click', function () { planSheetClose(); planAddBlank(s, key, k.id); });
  body.appendChild(blank);
}

function planOpenLibrary(key, group) {
  planLibTarget = key;
  planSheetClose();
  libraryContext = 'plan';
  libBackLabel('back_program');
  suggestedCategory = group || '';
  showScreen(libraryScreen);
  loadLibrary();
}

function planAddLibItem(built) {
  const s = planCurrent && planCurrent.sessions[planLibTarget];
  showScreen(document.getElementById('plan-screen'));
  if (!s) return;
  const type = built.exType || '';
  let kind = (type === 'distance' || type === 'distance_time') ? 'run' : (type === 'time' ? 'timed' : 'strength');
  if (planPendingKind && planReplaceIdx < 0) kind = planPendingKind;
  planPendingKind = '';
  const it = { kind: kind, libId: built.libId || '', sets: Number(built.sets) || 3 };
  if (!it.libId) it.name = built.name || '';
  if (kind === 'strength') { it.reps = String(built.reps || '8'); it.rest = built.rest || '2min'; }
  if (kind === 'run') { it.distance = built.distance || ''; it.rest = built.rest || ''; }
  if (kind === 'timed') { it.duration = built.duration || built.reps || ''; it.rest = built.rest || ''; }
  if (kind === 'swim') { it.distance = built.distance || ''; it.rest = built.rest || ''; }
  if (kind === 'warmup' || kind === 'mobility' || kind === 'drill') { if (built.duration) it.duration = built.duration; else if (built.distance) it.distance = built.distance; else it.reps = String(built.reps || '10'); }
  if (kind === 'wod') { delete it.sets; if (built.duration) it.duration = built.duration; if (built.reps) it.reps = String(built.reps); if (built.distance) it.distance = built.distance; }
  if (planReplaceIdx >= 0 && s.items[planReplaceIdx]) {
    const old = s.items[planReplaceIdx];
    ['component', 'purpose', 'note', 'intensity', 'basis'].forEach(function (f) { if (old[f]) it[f] = old[f]; });
    s.items[planReplaceIdx] = it;
    const at = planReplaceIdx;
    planReplaceIdx = -1;
    planTouch();
    openPlanSession(planLibTarget, at);
    return;
  }
  s.items.push(it);
  planTouch();
  openPlanSession(planLibTarget, s.items.length - 1);
}

/* ---------- البرامج ---------- */

async function openPlanTemplates() {
  const body = planSheetOpen(t('plan_templates_title'));
  body.appendChild(planEl('p', 'hint-text', t('loading')));
  const base = await planLoadTemplates();
  const custom = await planCustomTemplates();
  const all = custom.concat(base);
  body.innerHTML = '';
  const search = document.createElement('input');
  search.placeholder = t('plan_tpl_search');
  search.className = 'plan-tpl-search';
  const sportSel = document.createElement('select');
  fillSportSelect(sportSel, true);
  sportSel.value = planCurrent.sport || '';
  const list = planEl('div', 'plan-tpl-list');
  const draw = function () {
    list.innerHTML = '';
    const q = search.value.trim().toLowerCase();
    const rows = all.filter(function (tp) {
      if (sportSel.value && tp.sport !== sportSel.value) return false;
      if (!q) return true;
      return (pv(tp.title) + ' ' + (tp.title && tp.title.en) + ' ' + sportName(tp.sport)).toLowerCase().indexOf(q) !== -1;
    });
    if (!rows.length) list.appendChild(planEl('p', 'hint-text', t('plan_tpl_none')));
    rows.forEach(function (tp) {
      const weeks = hubTplWeeks(tp);
      const c = planEl('div', 'plan-tpl');
      c.setAttribute('data-id', tp.id);
      c.appendChild(planEl('strong', '', pv(tp.title)));
      if (tp._custom) {
        const st = hubStatusChip(tp._custom);
        if (st) c.appendChild(st);
      }
      c.appendChild(planEl('span', 'plan-tpl-meta', [sportName(tp.sport), t('plan_lv_' + tp.level), fill('plan_weeks_n', { n: weeks }), fill('plan_per_week', { n: tp.sessionsPerWeek })].join(' · ')));
      c.appendChild(planEl('p', 'plan-tpl-goal', pv(tp.goal)));
      const ph = planEl('div', 'plan-tpl-phases');
      (tp.periods || []).forEach(function (p) {
        const w = (p.blocks || []).reduce(function (x, b) { return x + (b.loads || []).length; }, 0);
        const seg = planEl('span', '', planPeriodType(p.type)[lang]);
        seg.style.flex = String(w || 1);
        seg.style.background = planPeriodType(p.type).color;
        ph.appendChild(seg);
      });
      c.appendChild(ph);
      const use = planEl('button', '', t('plan_use_tpl'));
      use.type = 'button';
      use.addEventListener('click', function () {
        const hasContent = Object.keys(planCurrent.sessions).length > 0;
        if (hasContent && !window.confirm(t('plan_replace_confirm'))) return;
        const start = planCurrent.start || todayStamp;
        planCurrent = planFromTemplate(tp, start);
        planSel.w = -1;
        planTouch();
        planSheetClose();
        renderPlan();
        setStatusMessage(document.getElementById('plan-msg'), t('plan_tpl_applied'), 'success');
      });
      c.appendChild(use);
      list.appendChild(c);
    });
  };
  search.addEventListener('input', draw);
  sportSel.addEventListener('change', draw);
  body.append(sportSel, search, list);
  draw();
}

async function planPushWeekToClient(w, n) {
  if (!planCtx || planCtx.kind !== 'client') return;
  if (!window.confirm(fill('plan_push_confirm', { n: n + 1 }))) return;
  const msg = document.getElementById('plan-msg');
  try {
    const snap = await getDoc(doc(db, 'workouts', planCtx.id));
    const week = normalizeWeek(snap.exists() ? snap.data().week : null);
    for (let d = 0; d < 7; d++) {
      const date = planAddDays(planCurrent.start, n * 7 + d);
      const idx = planWeekdayIndex(date);
      const key = w.days[d];
      const sess = key ? planCurrent.sessions[key] : null;
      week[idx] = sess ? planSessionToDay(sess) : normalizeDay({ title: '', rest: true });
    }
    if (docTooBig({ week: week }, msg)) return;
    await setDoc(doc(db, 'workouts', planCtx.id), { week: week }, { merge: true });
    if (currentClient === planCtx.id) coachWeek = week;
    notify(planCtx.id, 'workout', { target: 'training' });
    setStatusMessage(msg, fill('plan_pushed', { n: n + 1 }), 'success');
  } catch (error) {
    msg.className = 'message error';
    msg.textContent = problemText(error);
  }
}


/* طباعة وتصدير برامج العملاء (تدريب / تأهيل / تغذية / علاج طبيعي) — في features/client-print.js */
initClientPrint({ t, days, sectionName, daySessions, sessionLabel, rehabHasContent, exerciseDisplayName, saveCurrentDay, mealName, foodDisplayName, localiseReps, tr, physioHasContent, phRomName, planEl, planSheetOpen, planSheetClose, getLang: function () { return lang; }, getCoachNutrition: function () { return coachNutrition; }, getCoachWeek: function () { return coachWeek; }, getCoachRehab: function () { return coachRehab; }, getCurrentClient: function () { return currentClient; }, getCurrentClientName: function () { return currentClientName; }, getCoachPhysio: function () { return coachPhysio; } });

/* دليل المتخصصين: طلب الإدراج وشاشة الاعتماد — في features/directory.js */
initDirectory({ getDocsCached, setDoc, addDoc, deleteDoc, db, providerSpecialties, providerFromDoc, isFullAdminAccount, planEl, planSheetOpen, getLang: function () { return lang; }, getCurrentProviderEmail: function () { return currentProviderEmail; }, getCurrentProviderSpecialty: function () { return currentProviderSpecialty; }, getCurrentProviderSpecialties: function () { return currentProviderSpecialties; } });

/* «استكشف» من الدليل الحقيقي ولوحات الشركات — في features/explore-real.js */
initExploreReal({ auth, db, hideTestProviderFromMe, dirHashId });

/* features/season-plan.js */
runSeasonPlan6();

/* features/sport-library.js */
runSportLibrary();
