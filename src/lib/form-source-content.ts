// Authoritative text and rules extracted directly from the four official TRACC PDF forms
// in public/documents/. Do not silently alter legal or policy text without Board approval.

export const HOMEOWNER_GATE_CONFIDENTIALITY =
  "We would appreciate your cooperation in verifying and providing us with the above information. You are assured that this information will be kept in the strictest of confidence. The purpose of this request is to maintain proper records, identify the residents entitled to use the facilities, and have emergency contact information.";

export const POOL_STANDARD_RULES: readonly string[] = [
  "There is no lifeguard on duty, swim at your own risk. The Reserve at Cypress Creek Community Association waives all liability and assumes no responsibility for any personal injury, loss of property or damage to property.",
  "Pool gate must be kept closed at all times.",
  "It is the full responsibility of the parent or guardian to supervise the actions of their children at all times.",
  "To prevent pool contamination, no diapers will be permitted. Non-toilet trained children must wear watertight, especially designed \"swim diapers\" or leak-proof plastic pants.",
  "Residents and guests 15 years and younger must be accompanied by a responsible adult 18 years of age or older.",
  "Pool use is restricted to residents and their guests. A resident must accompany guests and are responsible to ensure that the guests obey these rules. Unauthorized persons using the pool will be trespassing and may be prosecuted. No more than four (4) guests per household may use the pool at one time. Refer to Pool Article A for further details.",
  "An adult 18 years of age or older must be present in the pool at all times, if the child does not demonstrate the ability to swim without difficulty.",
  "Swim accessories (fins, floats, masks, inflatable, kickboards, etc.) may be used if in accordance with their design and they do not affect the safety and enjoyment of other swimmers. Floats are limited to one-person size and may not be allowed in crowded conditions. No Frisbees or balls are allowed in the entire pool area. Please remember that flotation devices cannot be substitutes for adult supervision.",
  "No alcohol allowed in the pool area.",
  "No diving in the pool.",
  "No running in the pool area.",
  "No rowdy or unruly behavior such as horseplay, fighting, is allowed.",
  "No bicycles, skate boards, etc. in the pool area.",
  "Use the restrooms not the pool. Thank you.",
  "No pets are allowed within the pool enclosure.",
  "No breakable containers are allowed within the pool enclosure.",
  "All persons using the pool shall discard of their trash and remove all of their belongings before leaving the pool area. Please keep the area clean.",
  "Swimming suits required at all times.",
  "All rules posted in the pool area and common sense shall be observed at all times.",
  "The pool telephone is provided for 911 emergencies only.",
  "No smoking in the pool area. No smoking under the enclosed area, in the bathrooms, or on the pool deck.",
  "Any person with open wounds may not use the pool.",
  "Trash is to be deposited in the trashcans provided.",
  "This is your pool, please keep it clean.",
  "The swimming pool must be cleared of swimmers for a minimum of 20 minutes when thunder is heard. Any further instance of thunder resets the wait to another 20 minutes.",
  "For your safety, use the \"buddy system\". It is recommended not to swim alone.",
  "Homeowners must be current on all homeowner's fees and in good standing with the association in order to obtain key cards. Privileges may be suspended if there is a conflict as defined in the deed restrictions.",
];

export const POOL_WAIVER_INDEMNIFICATION =
  "Owners or Renters hereby INDEMNIFY, PROTECT, HOLD HARMLESS AND DEFEND the Association, its officers, directors, employees, agents and representatives, from and against all claims, demands, damages, injuries, losses, liens, causes of action, suits, judgments, liabilities, debts, costs and expenses, including Court costs and attorney's fees, of any nature, kind or description (including, without limitation, claims for injuries to or death of any person, or damages to or loss of any property) directly or indirectly arising out of or resulting from use of the common area swimming pool/recreational facility by themselves and their family members and/or guests.";

export const POOL_WAIVER_MULTI_OWNER_NOTE =
  "Note: If more than 2 homeowners are listed on the deed of trust, all homeowners must sign in order to obtain a key card.";

export const ARC_POOL_DEPOSIT_NOTICE =
  "As we live in a gated community, you will be required to provide a $1,000.00 damage deposit for a pool. A final inspection is required for the deposit to be refunded. Deposits should be made payable to the Association. THE OWNER IS RESPONSIBLE FOR SCHEDULING THE FINAL INSPECTION.";

export const ARC_MATERIALS_RETURN_NOTICE =
  "PLEASE NOTE: BLUEPRINTS, SAMPLES, ETC., SUBMITTED TO THE ARC COMMITTEE WILL NOT BE RETURNED.";

export const ARC_ACKNOWLEDGMENT_TEXT =
  "By submitting this application and by signing below, I understand that the Committee will not process the application without all of the information and samples. I understand that the Committee has up to thirty (30) days to review this application. I understand that if I make any alterations to the plans submitted, I will have to re-submit those changes for prior approval. I understand that I must obtain all City, County and State permits and inspections. The Committee is not responsible or liable for the projects' Engineering feasibility or accuracy.";

export const POLICY_DISCREPANCIES = [
  {
    id: "pool-reservation-conflict",
    title: "Pool Waiver (Article A) vs. February 2026 Pool Reservation Form",
    detail:
      "The older Pool Access & Liability Waiver (form_pool.pdf, Section II) states 3 weeks' advance notice, a $100 fee + $100 refundable deposit, and restricts Friday/Monday holiday weekends. The authoritative February 2026 Pool Reservation Request Form requires 2 weeks' advance notice, $100 for 2 hours / $150 for 3 hours, a separate $200 refundable deposit check, and specifically lists Good Friday, Easter, Memorial Day, Mother's Day, Father's Day, July 4th, and Labor Day (Friday–Sunday nearest holiday). The Board should reconcile form_pool.pdf Section II before production.",
  },
  {
    id: "arc-email-conflict",
    title: "ARC Submission Email Address Discrepancy",
    detail:
      "The official ARC Application PDF (form_acc-rev1.pdf, page 2) directs submissions to TRACC_ARC@yahoo.com, while the existing website Contact Us page lists rccacctg@gmail.com for ARC / Title Transfers. Configurable routing is provided in the Board Admin Portal so the Board can choose the canonical ARC destination.",
  },
  {
    id: "gate-remote-pricing",
    title: "Gate Transmitter Pricing & Request Categories",
    detail:
      "The original Gate & Homeowner Information Form (form_homeowner_gate.pdf) does not specify pricing for additional or replacement gate clickers. Request categories (new, additional, replacement, lost, damaged) are proposed usability improvements; pricing and fulfillment remain subject to Board confirmation.",
  },
  {
    id: "pool-holiday-july4-window",
    title: "July 4th 'Friday–Sunday Nearest Holiday' Rule",
    detail:
      "When July 4th falls on a Wednesday (e.g., 2029) or midweek day, 'Friday–Sunday nearest holiday' can be interpreted as either the preceding or following weekend (or July 4th itself plus the nearest weekend). The prototype flags both July 4th itself and the nearest Friday–Sunday weekend for Board review.",
  },
] as const;
