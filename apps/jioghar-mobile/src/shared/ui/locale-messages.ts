/** Shared UI wording; keep identical in Web and Native. Never translate user-entered data. */
export const LOCALES=['en-IN','hi-Latn-IN','mr-IN'] as const;
export type Locale=typeof LOCALES[number];
export const DEFAULT_LOCALE:Locale='en-IN';
export const LOCALE_STORAGE_KEY='jioghar.ui.language';
export const localeNames:Record<Locale,string>={'en-IN':'English','hi-Latn-IN':'Hinglish','mr-IN':'मराठी'};
export const messages:Readonly<Record<string,readonly [string,string,string]>>={
  "intake.title": ["Request JioGhar assistance","JioGhar assistance request karein","JioGhar सहाय्याची विनंती करा"],
  "intake.intro": ["Share a few property details. Our team can help you prepare your listing; verification and publication are separate steps.","Property ki kuch details share karein. Team listing prepare karne mein help karegi; verification aur publication alag steps hain.","मालमत्तेची काही माहिती द्या. आमची टीम सूची तयार करण्यास मदत करू शकते; पडताळणी आणि प्रकाशन स्वतंत्र टप्पे आहेत."],
  "intake.contact": ["Verified account contact","Verified account contact","पडताळलेला खाते संपर्क"],
  "intake.pincode": ["Service area PIN code","Service area PIN code","सेवा क्षेत्र पिन कोड"],
  "intake.selectPin": ["Select an eligible PIN code","Eligible PIN code chunein","पात्र पिन कोड निवडा"],
  "intake.pinUnavailable": ["This PIN code is not in an active service area.","Yeh PIN code active service area mein nahi hai.","हा पिन कोड सक्रिय सेवा क्षेत्रात नाही."],
  "intake.configuration": ["Property configuration","Property configuration","मालमत्ता संरचना"],
  "intake.rent": ["Indicative monthly rent (INR)","Indicative monthly rent (INR)","अंदाजित मासिक भाडे (INR)"],
  "intake.price": ["Indicative sale price (INR)","Indicative sale price (INR)","अंदाजित विक्री किंमत (INR)"],
  "intake.consent": ["I consent to JioGhar using these details and contacting my verified account to assist with this property listing.","Main JioGhar ko in details aur verified account contact ka use karke listing assistance dene ki consent deta hoon.","या मालमत्तेच्या सूचीसाठी सहाय्य देण्याकरिता माहिती व पडताळलेला खाते संपर्क वापरण्यास मी JioGhar ला संमती देतो."],
  "intake.submit": ["Submit assistance request","Assistance request submit karein","सहाय्य विनंती सादर करा"],
  "intake.unavailable": ["Could not verify your owner account or eligible service areas. Refresh or contact support.","Owner account ya eligible service areas verify nahi hue. Refresh karein ya support se contact karein.","मालक खाते किंवा पात्र सेवा क्षेत्र पडताळले गेले नाही. पुन्हा प्रयत्न करा किंवा सहाय्याशी संपर्क साधा."],
  "intake.duplicate": ["A matching active request already exists. Review your recorded requests.","Matching active request pehle se hai. Recorded requests dekhein.","जुळणारी सक्रिय विनंती आधीच आहे. नोंदवलेल्या विनंत्या पहा."],
  "intake.uncertain": ["The request is not yet confirmed. Refresh your records or retry the same request; do not create a duplicate.","Request abhi confirm nahi hai. Records refresh karein ya wahi request retry karein; duplicate na banayein.","विनंती अजून निश्चित नाही. नोंदी अद्ययावत करा किंवा तीच विनंती पुन्हा प्रयत्न करा; नक्कल तयार करू नका."],
  "intake.retry": ["Retry same request","Wahi request retry karein","तीच विनंती पुन्हा करा"],
  "intake.confirmed": ["Assistance request recorded and confirmed. Track the actual appointment and listing link below.","Assistance request record aur confirm ho gayi. Appointment aur listing link niche track karein.","सहाय्य विनंती नोंदवून निश्चित केली आहे. प्रत्यक्ष भेट व सूची लिंक खाली पहा."],
  "intake.cancelHelp": ["To withdraw or change an existing assistance request, contact support with the request reference.","Existing assistance request withdraw ya change karne ke liye request reference ke saath support se contact karein.","विद्यमान सहाय्य विनंती मागे घेण्यासाठी किंवा बदलण्यासाठी विनंती संदर्भासह सहाय्याशी संपर्क साधा."],
  "intake.landing": ["Request assistance using your verified account, or track an existing request and appointment.","Verified account se assistance request karein, ya existing request aur appointment track karein.","पडताळलेल्या खात्याद्वारे सहाय्य मागा किंवा विद्यमान विनंती आणि भेट ट्रॅक करा."],
  "alerts.title": ["Saved-search alerts","Saved-search alerts","जतन केलेल्या शोधांच्या सूचना"],
  "alerts.intro": ["Manage recorded in-app alert subscriptions. Subscription status does not confirm message delivery.","In-app alert subscriptions manage karein. Subscription status delivery confirm nahi karta.","अॅपमधील सूचना सदस्यता व्यवस्थापित करा. सदस्यतेची स्थिती सूचना मिळाल्याची खात्री देत नाही."],
  "alerts.consent": ["Daily in-app profile preference","Daily in-app profile preference","दररोज अॅपमधील सूचनेचे प्राधान्य"],
  "alerts.optIn": ["Consented and enabled","Consent aur preference enabled","संमती व प्राधान्य सक्रिय"],
  "alerts.optOut": ["Not opted in","Opt-in nahi hai","संमती दिलेली नाही"],
  "alerts.subscription": ["Recorded subscription","Recorded subscription","नोंदवलेली सदस्यता"],
  "alerts.none": ["Not recorded","Record nahi hua","नोंद नाही"],
  "alerts.quiet": ["Quiet hours","Quiet hours","शांत वेळ"],
  "alerts.conflict": ["Profile preference and subscription disagree. Disable the subscription or review your saved profile.","Profile preference aur subscription match nahi karte. Subscription disable karein ya profile review karein.","प्रोफाइल प्राधान्य आणि सदस्यता जुळत नाहीत. सदस्यता बंद करा किंवा प्रोफाइल तपासा."],
  "alerts.enable": ["Enable daily in-app alerts","Daily in-app alerts enable karein","दररोज अॅपमधील सूचना सुरू करा"],
  "alerts.disable": ["Disable subscription","Subscription disable karein","सदस्यता बंद करा"],
  "alerts.edit": ["Update quiet hours","Quiet hours update karein","शांत वेळ बदला"],
  "alerts.quietStart": ["Quiet start 0–23 (IST)","Quiet start 0–23 (IST)","शांत वेळ सुरू ०–२३ (IST)"],
  "alerts.quietEnd": ["Quiet end 0–23 (IST)","Quiet end 0–23 (IST)","शांत वेळ समाप्त ०–२३ (IST)"],
  "alerts.confirmEnable": ["I choose daily in-app match alerts, with these quiet hours. This does not enable SMS or WhatsApp.","Main in quiet hours ke saath daily in-app match alerts choose karta hoon. SMS ya WhatsApp enable nahi honge.","मी या शांत वेळेसह दररोज अॅपमधील जुळणी सूचना निवडतो. SMS किंवा WhatsApp सुरू होणार नाही."],
  "alerts.empty": ["No saved profiles yet. Create a profile before configuring alerts.","Abhi saved profile nahi hai. Alerts configure karne se pehle profile banayein.","अद्याप जतन केलेले प्रोफाइल नाही. सूचना सेट करण्यापूर्वी प्रोफाइल तयार करा."],
  "alerts.loadError": ["Could not verify your saved profiles and alert subscriptions.","Saved profiles aur alert subscriptions verify nahi hue.","जतन केलेले प्रोफाइल आणि सूचना सदस्यता पडताळता आल्या नाहीत."],
  "alerts.unconfirmed": ["Subscription outcome is unconfirmed. Refresh before trying again.","Subscription outcome confirm nahi hua. Retry se pehle refresh karein.","सदस्यतेचा निकाल निश्चित नाही. पुन्हा प्रयत्न करण्यापूर्वी अद्ययावत करा."],
  "alerts.confirmed": ["Subscription settings confirmed by the server.","Subscription settings server se confirm hui hain.","सदस्यतेची सेटिंग्ज सर्व्हरने निश्चित केली."],
  "insights.title": ["Listing activity","Listing activity","मालमत्ता गतिविधी"],
  "insights.intro": ["See recorded engagement with your property.","Apni property ki recorded activity dekhein.","आपल्या मालमत्तेची नोंदवलेली गतिविधी पहा."],
  "insights.back": ["Back to listing record","Listing record par wapas","मालमत्ता नोंदीकडे परत"],
  "insights.error": ["Listing activity could not be verified for this account.","Is account ke liye listing activity verify nahi hui.","या खात्यासाठी मालमत्ता गतिविधीची पडताळणी झाली नाही."],
  "insights.asOf": ["Retrieved at","Data mila","माहिती मिळाल्याची वेळ"],
  "insights.deduplicatedViews": ["Recorded distinct views","Recorded distinct views","नोंदवलेली वेगळी दृश्ये"],
  "insights.saves": ["Saved homes","Saved homes","जतन केलेली घरे"],
  "insights.enquiries": ["Enquiries","Enquiries","चौकशी"],
  "insights.visits": ["Visits recorded","Recorded visits","नोंदवलेल्या भेटी"],
  "insights.offers": ["Offers recorded","Recorded offers","नोंदवलेल्या ऑफर"],
  "insights.note": ["Counts are server records, not unique visitors, confirmed visits, conversion rates or completed deals. No customer identities are shown.","Counts server records hain; unique visitors, confirmed visits, conversion rates ya completed deals nahi. Customer identity nahi dikhayi jaati.","संख्या सर्व्हरवरील नोंदी दर्शवतात; स्वतंत्र अभ्यागत, निश्चित भेटी, रूपांतरण दर किंवा पूर्ण व्यवहार नाहीत. ग्राहकांची ओळख दाखवली जात नाही."],
  "staff.gov.locale.1": ["Access governance","Access governance","प्रवेश व्यवस्थापन"],
  "staff.gov.locale.2": ["Review persisted restriction records and their recorded lift timestamps. No session or account change is inferred.","Saved restriction records aur removal timestamps dekhein. Session ya account change assume nahi kiya jata.","निर्बंध नोंदी आणि निर्बंध हटवण्याची नोंदवलेली वेळ पहा. सत्र किंवा खात्यातील बदल गृहीत धरलेला नाही."],
  "staff.gov.locale.3": ["Refresh register","Register refresh karein","नोंदवही अद्ययावत करा"],
  "staff.gov.locale.4": ["Restricted account directory","Restricted accounts ki directory","निर्बंधित खात्यांची सूची"],
  "staff.gov.locale.5": ["Find record","Record khojein","नोंद शोधा"],
  "staff.gov.locale.6": ["Account or restriction reference","Account ya restriction reference","खाते किंवा निर्बंध संदर्भ"],
  "staff.gov.locale.7": ["Records","Records","नोंदी"],
  "staff.gov.locale.8": ["Active restrictions","Active restrictions","सक्रिय निर्बंध"],
  "staff.gov.locale.9": ["All returned records","Sabhi available records","सर्व उपलब्ध नोंदी"],
  "staff.gov.locale.10": ["Loading restrictions","Restrictions load ho rahe hain","निर्बंध लोड होत आहेत"],
  "staff.gov.locale.11": ["Restriction records","Restriction records","निर्बंध नोंदी"],
  "staff.gov.locale.12": ["Account {account}","Account {account}","खाते {account}"],
  "staff.gov.locale.13": ["Lift recorded","Restriction removal recorded","निर्बंध हटवण्याची नोंद"],
  "staff.gov.locale.14": ["No matching restriction records returned.","Matching restriction records nahi mile.","जुळणाऱ्या निर्बंध नोंदी मिळाल्या नाहीत."],
  "staff.gov.locale.15": ["Restriction details","Restriction details","निर्बंध तपशील"],
  "staff.gov.locale.16": ["Restriction reference","Restriction reference","निर्बंध संदर्भ"],
  "staff.gov.locale.17": ["Account reference","Account reference","खाते संदर्भ"],
  "staff.gov.locale.18": ["Recorded by","Record karne wale","नोंद करणारे"],
  "staff.gov.locale.19": ["Reason on record","Recorded reason","नोंदवलेले कारण"],
  "staff.gov.locale.20": ["No reason returned","Reason nahi mila","कारण मिळाले नाही"],
  "staff.gov.locale.21": ["Restriction recorded","Restriction recorded","निर्बंध नोंदवला"],
  "staff.gov.locale.22": ["No lift recorded","Removal record nahi hai","निर्बंध हटवण्याची नोंद नाही"],
  "staff.gov.locale.23": ["Current access must be enforced by the service.","Current access service ko enforce karna hai.","सध्याचा प्रवेश सेवेने नियंत्रित करणे आवश्यक आहे."],
  "staff.gov.locale.24": ["Decision controls pending verification","Decision controls ki verification pending","निर्णय नियंत्रणाची पडताळणी प्रलंबित"],
  "staff.gov.locale.25": ["Restriction lifting, role changes and session revocation require verified independent approval and current-session enforcement. This register is read-only.","Restriction removal, role changes aur session revocation ke liye independent approval aur session enforcement verify hona zaroori hai. Sirf authorized actions use karein.","निर्बंध हटवणे, भूमिका बदल आणि सत्र रद्द करण्यासाठी स्वतंत्र मंजुरी व सत्र नियंत्रणाची पडताळणी आवश्यक आहे. फक्त अधिकृत कृती वापरा."],
  "staff.gov.locale.26": ["Select a restriction","Restriction chunein","निर्बंध निवडा"],
  "staff.gov.locale.27": ["Inspect the persisted record and recorded lifecycle.","Saved record aur recorded lifecycle dekhein.","जतन केलेली नोंद आणि नोंदवलेले जीवनचक्र तपासा."],
  "staff.gov.locale.28": ["Authorized inventory","Authorized inventory","अधिकृत मालमत्ता सूची"],
  "staff.gov.locale.29": ["Property import history","Property import history","मालमत्ता आयात इतिहास"],
  "staff.gov.locale.30": ["Inspect persisted batches, their immutable hash and recorded maker/checker metadata. The history does not expose private CSV rows.","Saved batches, immutable hash aur recorded maker/checker details dekhein. Private CSV rows yahan nahi dikhte.","जतन केलेले बॅच, अपरिवर्तनीय हॅश आणि नोंदवलेले तयार करणारे/तपासणारे यांचा तपशील पहा. खाजगी CSV ओळी येथे दिसत नाहीत."],
  "staff.gov.locale.31": ["Prepare CSV","CSV taiyar karein","CSV तयार करा"],
  "staff.gov.locale.32": ["Search batch","Batch khojein","बॅच शोधा"],
  "staff.gov.locale.33": ["Source, batch ID or hash","Source, batch ID ya hash","स्रोत, बॅच आयडी किंवा हॅश"],
  "staff.gov.locale.34": ["All returned statuses","Sabhi available statuses","सर्व उपलब्ध स्थिती"],
  "staff.gov.locale.35": ["Loading batches","Batches load ho rahe hain","बॅच लोड होत आहेत"],
  "staff.gov.locale.36": ["Recorded batches","Recorded batches","नोंदवलेले बॅच"],
  "staff.gov.locale.37": ["{count} rows","{count} rows","{count} ओळी"],
  "staff.gov.locale.38": ["No matching saved batches returned.","Matching saved batches nahi mile.","जुळणारे जतन केलेले बॅच मिळाले नाहीत."],
  "staff.gov.locale.39": ["Batch reference","Batch reference","बॅच संदर्भ"],
  "staff.gov.locale.40": ["Rows","Rows","ओळी"],
  "staff.gov.locale.41": ["Submitted by","Submit karne wale","सादर करणारे"],
  "staff.gov.locale.42": ["Approved by","Approve karne wale","मंजूर करणारे"],
  "staff.gov.locale.43": ["Not recorded","Record nahi hua","नोंद नाही"],
  "staff.gov.locale.44": ["SHA-256 batch fingerprint","SHA-256 batch fingerprint","SHA-256 बॅच फिंगरप्रिंट"],
  "staff.gov.locale.45": ["Batch recorded","Batch recorded","बॅच नोंदवला"],
  "staff.gov.locale.46": ["Approval timestamp recorded","Approval timestamp recorded","मंजुरीची वेळ नोंदवली"],
  "staff.gov.locale.47": ["Independent approval not recorded","Independent approval record nahi hai","स्वतंत्र मंजुरीची नोंद नाही"],
  "staff.gov.locale.48": ["Owner consent and authorization must be verified.","Owner consent aur authorization verify hona zaroori hai.","मालकाची संमती आणि अधिकार पडताळणे आवश्यक आहे."],
  "staff.gov.locale.49": ["Execution and verification","Execution aur verification","अंमलबजावणी व पडताळणी"],
  "staff.gov.locale.50": ["Server status: {status}. Publication is a distinct workflow.","Server status: {status}. Publication alag workflow hai.","सर्व्हर स्थिती: {status}. प्रकाशन ही वेगळी प्रक्रिया आहे."],
  "staff.gov.locale.51": ["Execution awaiting safeguards","Execution safeguards pending","अंमलबजावणीचे सुरक्षा उपाय प्रलंबित"],
  "staff.gov.locale.52": ["Only verified owner authority, row-level validation and an independent approved batch can permit execution. This history never creates listings.","Verified owner authority, row-level validation aur independent approved batch ke baad hi execution ho sakta hai. History se listing create nahi hoti.","पडताळलेला मालक अधिकार, प्रत्येक ओळीची पडताळणी आणि स्वतंत्रपणे मंजूर बॅच असल्यावरच अंमलबजावणी होऊ शकते. इतिहासातून मालमत्ता सूची तयार होत नाही."],
  "staff.gov.locale.53": ["Select a batch","Batch chunein","बॅच निवडा"],
  "staff.gov.locale.54": ["Inspect its immutable identity and recorded status.","Batch ki immutable identity aur recorded status dekhein.","बॅचची अपरिवर्तनीय ओळख आणि नोंदवलेली स्थिती तपासा."],
  "staff.gov.locale.55": ["Content and locality","Content aur locality","माहिती आणि परिसर"],
  "staff.gov.locale.56": ["Locality information studio","Locality information studio","परिसर माहिती केंद्र"],
  "staff.gov.locale.57": ["Inspect the actual location catalogue and recorded data attribution before editorial review.","Editorial review se pehle actual location catalogue aur recorded data source dekhein.","संपादकीय समीक्षेपूर्वी प्रत्यक्ष स्थान सूची आणि नोंदवलेला माहिती स्रोत तपासा."],
  "staff.gov.locale.58": ["Refresh catalogue","Catalogue refresh karein","सूची अद्ययावत करा"],
  "staff.gov.locale.59": ["Locality (server filter)","Locality (server filter)","परिसर (सर्व्हर फिल्टर)"],
  "staff.gov.locale.60": ["Exact locality name","Exact locality name","परिसराचे अचूक नाव"],
  "staff.gov.locale.61": ["Search current results","Current results khojein","सध्याचे निकाल शोधा"],
  "staff.gov.locale.62": ["Place name or category","Place name ya category","ठिकाणाचे नाव किंवा वर्ग"],
  "staff.gov.locale.63": ["Apply locality","Locality apply karein","परिसर लागू करा"],
  "staff.gov.locale.64": ["Loading locality information","Locality information load ho rahi hai","परिसर माहिती लोड होत आहे"],
  "staff.gov.locale.65": ["Points of interest","Points of interest","महत्त्वाची ठिकाणे"],
  "staff.gov.locale.66": ["No matching points of interest returned.","Matching places nahi mile.","जुळणारी महत्त्वाची ठिकाणे मिळाली नाहीत."],
  "staff.gov.locale.67": ["Latitude","Latitude","अक्षांश"],
  "staff.gov.locale.68": ["Longitude","Longitude","रेखांश"],
  "staff.gov.locale.69": ["Recorded source","Recorded source","नोंदवलेला स्रोत"],
  "staff.gov.locale.70": ["Select a point of interest","Point of interest chunein","महत्त्वाचे ठिकाण निवडा"],
  "staff.gov.locale.71": ["Review its locality, coordinates and source attribution.","Locality, coordinates aur source attribution dekhein.","परिसर, स्थाननिर्देशांक आणि स्रोत तपासा."],
  "staff.gov.locale.72": ["Check public content claims","Public content claims check karein","सार्वजनिक माहितीचे दावे तपासा"],
  "staff.gov.locale.73": ["{count} matching · max {limit}","{count} matching · max {limit}","{count} जुळणारे · कमाल {limit}"],
  "staff.gov.locale.74": ["{count} matching · latest {limit}","{count} matching · latest {limit}","{count} जुळणारे · नवीनतम {limit}"],
  "staff.match.kicker": ["Discovery governance","Discovery governance","शोध व्यवस्थापन"],
  "staff.match.title": ["Matching policy studio","Matching policy studio","जुळणी धोरण केंद्र"],
  "staff.match.intro": ["Inspect active matching weights, minimum information coverage and historical versions.","Active matching weights, minimum information coverage aur purane versions dekhein.","सक्रिय जुळणी भार, किमान माहितीची व्याप्ती आणि जुने आवृत्ती तपासा."],
  "staff.match.refresh": ["Refresh versions","Versions refresh karein","आवृत्ती अद्ययावत करा"],
  "staff.match.loading": ["Loading policy versions","Policy versions load ho rahe hain","धोरण आवृत्ती लोड होत आहेत"],
  "staff.match.returned": ["Returned versions","Available versions","उपलब्ध आवृत्ती"],
  "staff.match.active": ["Active versions","Active versions","सक्रिय आवृत्ती"],
  "staff.match.search": ["Search policy","Policy khojein","धोरण शोधा"],
  "staff.match.placeholder": ["Policy code or version","Policy code ya version","धोरण कोड किंवा आवृत्ती"],
  "staff.match.all": ["All versions","Sabhi versions","सर्व आवृत्ती"],
  "staff.match.versions": ["Policy versions","Policy versions","धोरण आवृत्ती"],
  "staff.match.count": ["{count} matching","{count} results","{count} जुळणारे"],
  "staff.match.summary": ["Version {version} · Coverage {coverage}%","Version {version} · Coverage {coverage}%","आवृत्ती {version} · व्याप्ती {coverage}%"],
  "staff.match.empty": ["No matching policy versions returned.","Koi matching policy version nahi mila.","जुळणारी धोरण आवृत्ती मिळाली नाही."],
  "staff.match.version": ["Policy version","Policy version","धोरण आवृत्ती"],
  "staff.match.coverage": ["Minimum coverage","Minimum coverage","किमान व्याप्ती"],
  "staff.match.timestamp": ["Recorded timestamp","Recorded samay","नोंदवलेली वेळ"],
  "staff.match.threshold": ["Minimum coverage threshold","Minimum coverage limit","किमान व्याप्ती मर्यादा"],
  "staff.match.weights": ["Returned weights","Available weights","उपलब्ध भार"],
  "staff.match.format": ["The weight format is not supported by this client. No values have been inferred.","Weight format is client mein supported nahi hai. Koi value assume nahi ki gayi.","या क्लायंटमध्ये भार स्वरूप समर्थित नाही. कोणतीही मूल्ये गृहीत धरलेली नाहीत."],
  "staff.match.noWeights": ["No individual weights returned.","Individual weights nahi mile.","स्वतंत्र भार मिळाले नाहीत."],
  "staff.match.workflow": ["Governance workflow","Governance workflow","व्यवस्थापन कार्यप्रवाह"],
  "staff.match.inspect": ["Inspect current version","Current version dekhein","सध्याची आवृत्ती तपासा"],
  "staff.match.retrieved": ["Retrieved from the policy catalogue.","Policy catalogue se mila.","धोरण सूचीमधून मिळाले."],
  "staff.match.prepare": ["Prepare changed policy","Updated policy taiyar karein","बदललेले धोरण तयार करा"],
  "staff.match.validate": ["Typed weighting and impact validation required.","Typed weighting aur impact validation zaroori hai.","भार आणि परिणामाची पडताळणी आवश्यक आहे."],
  "staff.match.review": ["Independent review and activation","Independent review aur activation","स्वतंत्र समीक्षा आणि सक्रियता"],
  "staff.match.approve": ["Approval, concurrency and revision evidence required.","Approval, concurrency aur revision evidence zaroori hai.","मंजुरी, समवर्ती बदल आणि आवृत्तीचा पुरावा आवश्यक आहे."],
  "staff.match.select": ["Select a policy version","Policy version chunein","धोरण आवृत्ती निवडा"],
  "staff.match.selectIntro": ["Review its coverage and weighting without changing customer results.","Customer results badle bina coverage aur weighting review karein.","ग्राहक निकाल न बदलता व्याप्ती आणि भार तपासा."],
  "launch.support.issue": ["Issue description","Issue ki details","समस्येचे वर्णन"],
  "launch.support.recorded": ["The recorded description and resolution are shown for the selected case. Conversation and revision history are not supplied.","Selected case ka recorded description aur resolution yahan hai. Conversation aur revision history available nahi hai.","निवडलेल्या प्रकरणाचे नोंदवलेले वर्णन आणि निराकरण दाखवले आहे. संभाषण आणि बदलांचा इतिहास उपलब्ध नाही."],

  "launch.support.verify": ["Could not verify this support case.","Support case verify nahi hua.","हे सहाय्य प्रकरण पडताळता आले नाही."],

  "launch.cost.withdraw": ["Withdraw unapproved cost","Unapproved cost withdraw karein","मंजुरी न मिळालेला खर्च मागे घ्या"],
  "launch.cost.confirmWithdrawal": ["Confirm withdrawal before approval","Approval se pehle withdrawal confirm karein","मंजुरीपूर्वी खर्च मागे घेण्याची पुष्टी करा"],

  "launch.demandBoard.0": ["Live Demand Board","Live demand board","लाईव्ह घरांची मागणी"],
  "launch.demandBoard.1": ["Aggregate interests from saved home preferences, not verified enquiries or guaranteed customers.","Saved home preferences se kul interest; verified enquiry ya guaranteed customer nahi.","जतन केलेल्या घराच्या पसंतींवर आधारित एकत्रित मागणी; पडताळलेल्या चौकशा किंवा हमीचे ग्राहक नाहीत."],
  "launch.demandBoard.2": ["Demand information is temporarily unavailable. Please refresh.","Demand ki jaankari abhi uplabdh nahi hai. Refresh karein.","मागणीची माहिती सध्या उपलब्ध नाही. पुन्हा लोड करा."],
  "launch.demandBoard.3": ["Last updated (IST)","Aakhri update (IST)","शेवटचे अद्यतन (IST)"],
  "launch.demandBoard.4": ["Only groups above the privacy threshold are shown. People may appear in more than one group.","Sirf privacy limit poori karne wale groups dikhte hain. Ek vyakti kai groups mein ho sakta hai.","गोपनीयतेची किमान मर्यादा पूर्ण करणारे गटच दिसतात. एक व्यक्ती एकापेक्षा अधिक गटांत असू शकते."],
  "launch.demandBoard.5": ["Minimum bedrooms","Kam se kam bedrooms","किमान शयनकक्ष"],
  "launch.demandBoard.6": ["Distinct members in this group","Is group ke alag-alag members","या गटातील स्वतंत्र सदस्य"],
  "launch.demandBoard.7": ["No public demand groups are available to display yet. This does not mean there is no demand.","Abhi dikhane ke liye public demand groups nahi hain. Iska matlab demand na hona nahi hai.","सध्या दाखवण्यासाठी सार्वजनिक मागणीचे गट उपलब्ध नाहीत. याचा अर्थ मागणी नाही असा होत नाही."],

  "common.language": [
    "Language",
    "Bhasha",
    "भाषा"
  ],
  "common.unavailable": [
    "Text unavailable",
    "Text abhi uplabdh nahin hai",
    "मजकूर उपलब्ध नाही"
  ],
  "common.loading": [
    "Loading.",
    "Load ho raha hai.",
    "माहिती लोड होत आहे."
  ],
  "common.retry": [
    "Retry",
    "Phir koshish karein",
    "पुन्हा प्रयत्न करा"
  ],
  "common.back": [
    "Back",
    "Peechhe",
    "मागे"
  ],
  "common.next": [
    "Next",
    "Aage",
    "पुढे"
  ],
  "common.continue": [
    "Continue",
    "Aage badhein",
    "पुढे जा"
  ],
  "common.cancel": [
    "Cancel",
    "Radd karein",
    "रद्द करा"
  ],
  "common.clear": [
    "Clear",
    "Hatayein",
    "काढा"
  ],
  "common.clearAll": [
    "Clear all",
    "Sab hatayein",
    "सर्व काढा"
  ],
  "common.refresh": [
    "Refresh",
    "Dobara load karein",
    "पुन्हा लोड करा"
  ],
  "common.saved": [
    "Saved",
    "Save ho gaya",
    "जतन केले"
  ],
  "common.save": [
    "Save",
    "Save karein",
    "जतन करा"
  ],
  "common.selected": [
    "Selected",
    "Chuna gaya",
    "निवडले"
  ],
  "common.remove": [
    "Remove",
    "Hatayein",
    "काढा"
  ],
  "common.any": [
    "Any",
    "Koi bhi",
    "कोणतेही"
  ],
  "common.notReported": [
    "Not reported",
    "Jankari nahin di gayi",
    "माहिती दिलेली नाही"
  ],
  "common.notApplicable": [
    "Not applicable",
    "Lagu nahin",
    "लागू नाही"
  ],
  "common.status": [
    "Status",
    "Sthiti",
    "स्थिती"
  ],
  "common.details": [
    "Details",
    "Jankari",
    "तपशील"
  ],
  "common.search": [
    "Search",
    "Dhundhein",
    "शोधा"
  ],
  "common.searching": [
    "Searching.",
    "Dhundh rahe hain.",
    "शोधत आहोत."
  ],
  "common.confirm": [
    "Confirm",
    "Confirm karein",
    "खात्री करा"
  ],
  "common.saving": [
    "Saving.",
    "Save ho raha hai.",
    "जतन होत आहे."
  ],
  "common.close": [
    "Close",
    "Band karein",
    "बंद करा"
  ],
  "common.skip": [
    "Skip to content",
    "Seedhe content par jayein",
    "थेट मजकुराकडे जा"
  ],
  "nav.home": [
    "Find a home",
    "Ghar dhundhein",
    "घर शोधा"
  ],
  "nav.saved": [
    "Saved homes",
    "Save kiye ghar",
    "जतन केलेली घरे"
  ],
  "nav.savedShort": [
    "Saved",
    "Saved",
    "जतन केलेली"
  ],
  "nav.deals": [
    "My deals",
    "Meri deals",
    "माझे व्यवहार"
  ],
  "nav.list": [
    "List your property",
    "Apni property list karein",
    "मालमत्ता नोंदवा"
  ],
  "nav.myHomes": [
    "My properties",
    "Meri properties",
    "माझ्या मालमत्ता"
  ],
  "nav.visits": [
    "Visits",
    "Ghar ki visits",
    "घर पाहण्याच्या भेटी"
  ],
  "nav.account": [
    "Account",
    "Account",
    "खाते"
  ],
  "nav.myAccount": [
    "My account",
    "Mera account",
    "माझे खाते"
  ],
  "nav.support": [
    "Support",
    "Madad",
    "मदत"
  ],
  "nav.notifications": [
    "Notifications",
    "Updates",
    "सूचना"
  ],
  "nav.signIn": [
    "Sign in",
    "Sign in karein",
    "साइन इन करा"
  ],
  "nav.signOut": [
    "Sign out",
    "Sign out karein",
    "साइन आउट करा"
  ],
  "nav.signingOut": [
    "Signing out.",
    "Sign out ho raha hai.",
    "साइन आउट होत आहे."
  ],
  "nav.staff": [
    "Staff",
    "Team",
    "कर्मचारी"
  ],
  "home.eyebrow": [
    "Direct owners · Managed assistance",
    "Seedhe owners · Team ki madad",
    "थेट मालक · टीमची मदत"
  ],
  "home.title": [
    "Find a home that fits your life.",
    "Apni pasand ka ghar dhundhein.",
    "तुमच्या पसंतीचे घर शोधा."
  ],
  "home.subtitle": [
    "Search with confidence. No independent brokers, just real homes and transparent assistance.",
    "Bharose se ghar dhundhein. Independent brokers nahin, asli listings aur saaf jankari.",
    "विश्वासाने घर शोधा. स्वतंत्र दलाल नाहीत, खरी घरे आणि पारदर्शक मदत."
  ],
  "home.sellLet": [
    "Sell / Let",
    "Bechein / Kiraye par dein",
    "विका / भाड्याने द्या"
  ],
  "home.serviceArea": [
    "Service area",
    "Seva ka ilaka",
    "सेवा क्षेत्र"
  ],
  "home.allAreas": [
    "All supported areas",
    "Sabhi available ilake",
    "सर्व उपलब्ध क्षेत्रे"
  ],
  "home.location": [
    "Locality",
    "Ilaka",
    "परिसर"
  ],
  "home.locationHint": [
    "e.g. New Panvel",
    "Jaise New Panvel",
    "उदा. न्यू पनवेल"
  ],
  "home.pin": [
    "PIN code (optional)",
    "PIN code (optional)",
    "पिन कोड (ऐच्छिक)"
  ],
  "home.pinHint": [
    "6-digit PIN",
    "6 digit PIN",
    "६ अंकी पिन"
  ],
  "home.propertyType": [
    "Property type",
    "Property ka type",
    "मालमत्तेचा प्रकार"
  ],
  "home.configuration": [
    "Configuration",
    "BHK",
    "घराची रचना (BHK)"
  ],
  "home.budget": [
    "Budget",
    "Budget",
    "बजेट"
  ],
  "home.matchLink": [
    "Not sure where to start? Find my home",
    "Samajh nahin aa raha? Apni pasand ka ghar dhundhein",
    "सुरुवात कुठून करावी? माझ्या पसंतीचे घर शोधा"
  ],
  "home.ways": [
    "Explore your way",
    "Apne tareeke se dhundhein",
    "तुमच्या पद्धतीने शोधा"
  ],
  "home.waysTitle": [
    "Start with what matters to you.",
    "Jo aapke liye zaroori hai, usse shuru karein.",
    "तुमच्यासाठी महत्त्वाच्या गोष्टींपासून सुरुवात करा."
  ],
  "home.rentHomes": [
    "Homes to rent",
    "Kiraye ke ghar",
    "भाड्याची घरे"
  ],
  "home.buyHomes": [
    "Homes to buy",
    "Kharidne ke ghar",
    "विक्रीची घरे"
  ],
  "home.match": [
    "Find my match",
    "Meri pasand ka ghar",
    "माझ्या आवडीचे घर"
  ],
  "home.owners": [
    "For property owners",
    "Property owners ke liye",
    "मालमत्ता मालकांसाठी"
  ],
  "home.ownerTitle": [
    "Have a home to sell or rent?",
    "Ghar bechna hai ya kiraye par dena hai?",
    "घर विकायचे किंवा भाड्याने द्यायचे आहे?"
  ],
  "home.ownerCopy": [
    "List it yourself or ask our team to help you get started.",
    "Khud list karein ya hamari team ki madad lein.",
    "स्वतः नोंदवा किंवा सुरुवातीसाठी आमच्या टीमची मदत घ्या."
  ],
  "home.buy": [
    "Buy",
    "Kharidein",
    "खरेदी करा"
  ],
  "home.rent": [
    "Rent",
    "Kiraye par",
    "भाड्याने"
  ],
  "home.sell": [
    "Sell",
    "Bechein",
    "विका"
  ],
  "home.rentOut": [
    "Rent out",
    "Kiraye par dein",
    "भाड्याने द्या"
  ],
  "home.searchHomes": [
    "Search homes",
    "Ghar dhundhein",
    "घरे शोधा"
  ],
  "home.searchResults": [
    "Homes matching your needs",
    "Aapki pasand ke ghar",
    "तुमच्या गरजेनुसार घरे"
  ],
  "home.homesIn": [
    "Homes in {location}",
    "{location} mein ghar",
    "{location} येथील घरे"
  ],
  "home.resultsCount": [
    "{count} published homes",
    "{count} listed ghar",
    "{count} प्रकाशित घरे"
  ],
  "home.basicCount": [
    "{count} returned homes (basic search)",
    "{count} ghar (basic search)",
    "{count} घरे (मूलभूत शोध)"
  ],
  "home.finding": [
    "Finding homes.",
    "Ghar dhundh rahe hain.",
    "घरे शोधत आहोत."
  ],
  "home.searchUnavailable": [
    "Search unavailable",
    "Search abhi nahin ho pa raha",
    "शोध सध्या उपलब्ध नाही"
  ],
  "home.noHomes": [
    "No published homes match",
    "Abhi koi matching ghar nahin mila",
    "सध्या जुळणारे घर सापडले नाही"
  ],
  "home.broaden": [
    "Try broadening your search.",
    "Thode filters badal kar dekhein.",
    "काही फिल्टर बदलून पाहा."
  ],
  "home.loadFailed": [
    "We couldn't load matching homes",
    "Matching ghar load nahin ho paaye",
    "जुळणारी घरे लोड झाली नाहीत"
  ],
  "home.basicSearch": [
    "Open basic search",
    "Basic search kholein",
    "मूलभूत शोध उघडा"
  ],
  "home.switchBasic": [
    "Switch to basic search",
    "Basic search par jayein",
    "मूलभूत शोध वापरा"
  ],
  "home.basicNotice": [
    "Smart search is temporarily unavailable. Showing actual published basic-search results. Lifestyle filters require smart search.",
    "Smart search abhi uplabdh nahin hai. Basic search mein asli listed ghar dikh rahe hain. Lifestyle filters ke liye smart search chahiye.",
    "स्मार्ट शोध सध्या उपलब्ध नाही. मूलभूत शोधातील खरी प्रकाशित घरे दिसत आहेत. जीवनशैलीच्या फिल्टरसाठी स्मार्ट शोध आवश्यक आहे."
  ],
  "home.illustration": [
    "Illustrative categories, not listings",
    "Sirf category ki tasveer, asli listing nahin",
    "केवळ प्रकारांचे चित्र, खरी मालमत्ता नाही"
  ],
  "home.areaRetry": [
    "Retry service areas",
    "Seva ke ilake dobara dekhein",
    "सेवा क्षेत्रे पुन्हा तपासा"
  ],
  "filters.title": [
    "Filters",
    "Filters",
    "फिल्टर"
  ],
  "filters.reset": [
    "Reset",
    "Reset karein",
    "रीसेट करा"
  ],
  "filters.clear": [
    "Clear filters",
    "Filters hatayein",
    "फिल्टर काढा"
  ],
  "filters.apply": [
    "Apply filters",
    "Filters lagayein",
    "फिल्टर लागू करा"
  ],
  "filters.monthly": [
    "Monthly budget",
    "Mahine ka budget",
    "मासिक बजेट"
  ],
  "filters.purchase": [
    "Purchase budget",
    "Kharid ka budget",
    "खरेदीचे बजेट"
  ],
  "filters.min": [
    "Min (INR)",
    "Kam se kam (₹)",
    "किमान (₹)"
  ],
  "filters.max": [
    "Max (INR)",
    "Zyada se zyada (₹)",
    "कमाल (₹)"
  ],
  "filters.anyBudget": [
    "Any budget",
    "Koi bhi budget",
    "कोणतेही बजेट"
  ],
  "filters.customBudget": [
    "Custom budget",
    "Apna budget",
    "स्वतःचे बजेट"
  ],
  "filters.upTo": [
    "Up to {amount}",
    "{amount} tak",
    "{amount} पर्यंत"
  ],
  "filters.from": [
    "From {amount}",
    "{amount} se",
    "{amount} पासून"
  ],
  "filters.sort": [
    "Sort",
    "Kram chunein",
    "क्रमवारी"
  ],
  "filters.newest": [
    "Newest",
    "Naye pehle",
    "नवीन प्रथम"
  ],
  "filters.low": [
    "Price: low to high",
    "Kam se zyada keemat",
    "कमी ते जास्त किंमत"
  ],
  "filters.high": [
    "Price: high to low",
    "Zyada se kam keemat",
    "जास्त ते कमी किंमत"
  ],
  "filters.areaFirst": [
    "Largest area first",
    "Bada ghar pehle",
    "मोठे क्षेत्र प्रथम"
  ],
  "filters.furnishing": [
    "Furnishing",
    "Furnishing",
    "फर्निशिंग"
  ],
  "filters.unfurnished": [
    "Unfurnished",
    "Bina furniture",
    "फर्निचर नसलेले"
  ],
  "filters.semi": [
    "Semi-furnished",
    "Kuch furniture ke saath",
    "काही फर्निचरसह"
  ],
  "filters.full": [
    "Fully furnished",
    "Poore furniture ke saath",
    "पूर्ण फर्निचरसह"
  ],
  "filters.lifestyle": [
    "Lifestyle & amenities",
    "Pasand aur suvidhayein",
    "जीवनशैली व सुविधा"
  ],
  "filters.area": [
    "Area",
    "Area",
    "क्षेत्रफळ"
  ],
  "filters.areaBasis": [
    "Area basis",
    "Area ka type",
    "क्षेत्रफळाचा प्रकार"
  ],
  "filters.areaSize": [
    "Carpet / built-up area",
    "Carpet / built-up area",
    "कार्पेट / बांधकाम क्षेत्रफळ"
  ],
  "filters.carpet": [
    "Carpet",
    "Carpet",
    "कार्पेट"
  ],
  "filters.builtUp": [
    "Built-up",
    "Built-up",
    "बांधकाम क्षेत्र"
  ],
  "filters.superBuilt": [
    "Super built-up",
    "Super built-up",
    "सुपर बिल्ट-अप"
  ],
  "filters.unit": [
    "Unit",
    "Unit",
    "एकक"
  ],
  "filters.sqft": [
    "Sq ft",
    "Sq ft",
    "चौ. फूट"
  ],
  "filters.sqm": [
    "Sq m",
    "Sq m",
    "चौ. मीटर"
  ],
  "filters.minArea": [
    "Min area",
    "Kam se kam area",
    "किमान क्षेत्रफळ"
  ],
  "filters.maxArea": [
    "Max area",
    "Zyada se zyada area",
    "कमाल क्षेत्रफळ"
  ],
  "filters.deposit": [
    "Refundable deposit",
    "Wapas milne wala deposit",
    "परत मिळणारी ठेव"
  ],
  "filters.maxDeposit": [
    "Maximum (INR)",
    "Zyada se zyada (₹)",
    "कमाल (₹)"
  ],
  "filters.rentOnly": [
    "Rent only",
    "Sirf kiraye ke liye",
    "फक्त भाड्यासाठी"
  ],
  "filters.pending": [
    "Pending",
    "Abhi uplabdh nahin",
    "अद्याप उपलब्ध नाही"
  ],
  "filters.metadataPending": [
    "Metadata pending",
    "Filter ki jankari baki hai",
    "फिल्टरची माहिती प्रलंबित आहे"
  ],
  "filters.validation": [
    "Check budget, area, deposit ranges and six-digit pincode.",
    "Budget, area, deposit aur 6 digit PIN check karein.",
    "बजेट, क्षेत्रफळ, ठेव आणि सहा अंकी पिन तपासा."
  ],
  "filters.bhkHelp": [
    "Choose 1-3 BHK together, or select 1 RK / 4+ separately.",
    "1-3 BHK saath chun sakte hain, ya 1 RK / 4+ alag chunein.",
    "१-३ BHK एकत्र निवडा किंवा १ RK / ४+ वेगळे निवडा."
  ],
  "filters.parking": [
    "Parking",
    "Parking",
    "पार्किंग"
  ],
  "filters.pet": [
    "Pet friendly",
    "Pets allowed",
    "पाळीव प्राण्यांना परवानगी"
  ],
  "filters.lift": [
    "Lift access",
    "Lift ki suvidha",
    "लिफ्टची सुविधा"
  ],
  "filters.ev": [
    "EV charging",
    "EV charging",
    "ईव्ही चार्जिंग"
  ],
  "filters.stepFree": [
    "Step-free entry",
    "Bina seedhi entry",
    "पायऱ्यांशिवाय प्रवेश"
  ],
  "filters.power": [
    "Power backup",
    "Power backup",
    "वीज बॅकअप"
  ],
  "filters.balcony": [
    "Balcony",
    "Balcony",
    "बाल्कनी"
  ],
  "filters.smoke": [
    "Smoke-free home",
    "Smoking-free ghar",
    "धूम्रपानमुक्त घर"
  ],
  "filters.nearStation": [
    "Near station",
    "Station ke paas",
    "स्थानकाजवळ"
  ],
  "property.apartment": [
    "Apartment",
    "Flat",
    "फ्लॅट"
  ],
  "property.house": [
    "Independent house",
    "Independent ghar",
    "स्वतंत्र घर"
  ],
  "property.commercial": [
    "Commercial office / shop",
    "Office / dukaan",
    "कार्यालय / दुकान"
  ],
  "property.published": [
    "Published listing",
    "Listed property",
    "प्रकाशित मालमत्ता"
  ],
  "property.photoUnavailable": [
    "Approved photograph unavailable",
    "Approved photo abhi nahin hai",
    "मंजूर छायाचित्र उपलब्ध नाही"
  ],
  "property.photoApproved": [
    "Approved property photograph",
    "Approved property photo",
    "मालमत्तेचे मंजूर छायाचित्र"
  ],
  "property.view": [
    "View home",
    "Ghar dekhein",
    "घर पहा"
  ],
  "property.compare": [
    "Compare",
    "Compare karein",
    "तुलना करा"
  ],
  "property.compareHomes": [
    "Compare homes",
    "Ghar compare karein",
    "घरांची तुलना करा"
  ],
  "property.saveHome": [
    "Save home",
    "Ghar save karein",
    "घर जतन करा"
  ],
  "property.removeSaved": [
    "Remove saved home",
    "Saved ghar hatayein",
    "जतन केलेले घर काढा"
  ],
  "property.month": [
    "/ month",
    "/ mahina",
    "/ महिना"
  ],
  "property.price": [
    "Price",
    "Keemat",
    "किंमत"
  ],
  "property.maintenance": [
    "Maintenance",
    "Maintenance",
    "देखभाल शुल्क"
  ],
  "property.deposit": [
    "Deposit",
    "Deposit",
    "ठेव"
  ],
  "property.map": [
    "Map links",
    "Map dekhein",
    "नकाशा पहा"
  ],
  "property.cards": [
    "Cards",
    "Cards",
    "कार्ड्स"
  ],
  "property.list": [
    "List",
    "List",
    "यादी"
  ],
  "property.grid": [
    "Grid",
    "Grid",
    "ग्रिड"
  ],
  "property.approxLocation": [
    "Approximate location",
    "Lagbhag location",
    "अंदाजे ठिकाण"
  ],
  "property.back": [
    "Back to results",
    "Results par wapas",
    "निकालांकडे परत"
  ],
  "property.loading": [
    "Loading property.",
    "Property load ho rahi hai.",
    "मालमत्ता लोड होत आहे."
  ],
  "property.unavailable": [
    "Property unavailable",
    "Property abhi available nahin hai",
    "मालमत्ता उपलब्ध नाही"
  ],
  "property.otherHomes": [
    "Explore other homes",
    "Doosre ghar dekhein",
    "इतर घरे पहा"
  ],
  "property.enquire": [
    "I'm interested",
    "Mujhe dilchaspi hai",
    "मला रस आहे"
  ],
  "property.bookVisit": [
    "Book a visit",
    "Ghar dekhne ka time chunein",
    "घर पाहण्याची वेळ ठरवा"
  ],
  "property.trust": [
    "Trust Passport",
    "Verification ki jankari",
    "पडताळणीची माहिती"
  ],
  "property.facts": [
    "What this home offers",
    "Is ghar ki suvidhayein",
    "या घरातील सुविधा"
  ],
  "property.photos": [
    "Photos",
    "Photos",
    "छायाचित्रे"
  ],
  "property.floorPlan": [
    "Floor plan",
    "Floor plan",
    "मजल्याचा आराखडा"
  ],
  "property.video": [
    "Video",
    "Video",
    "व्हिडिओ"
  ],
  "property.tour": [
    "360° tour",
    "360° tour",
    "३६०° फेरफटका"
  ],
  "auth.welcome": [
    "Welcome to JioGhar",
    "JioGhar mein aapka swagat hai",
    "JioGhar मध्ये आपले स्वागत आहे"
  ],
  "auth.staffSignIn": [
    "Staff sign in",
    "Team sign in",
    "कर्मचारी साइन इन"
  ],
  "auth.staffIntro": [
    "JioGhar staff workspace",
    "JioGhar team workspace",
    "JioGhar कर्मचारी कार्यक्षेत्र"
  ],
  "auth.staffCopy": [
    "Review assigned work, customer cases and service operations in your authorized workspace.",
    "Apna assigned kaam, customer cases aur services dekhein.",
    "नियुक्त केलेले काम, ग्राहक प्रकरणे आणि सेवा पहा."
  ],
  "auth.move": [
    "Make your next move with JioGhar.",
    "JioGhar ke saath apna agla kadam lein.",
    "JioGhar सोबत पुढचे पाऊल टाका."
  ],
  "auth.copy": [
    "Save homes, manage your listing and keep track of your property journey in one account.",
    "Ghar save karein, property list manage karein aur sab updates ek account mein dekhein.",
    "घरे जतन करा, मालमत्तेची नोंद सांभाळा आणि सर्व अपडेट एकाच खात्यात पहा."
  ],
  "auth.contact": [
    "Contact",
    "Sampark",
    "संपर्क"
  ],
  "auth.verification": [
    "Verification",
    "Jaanch",
    "पडताळणी"
  ],
  "auth.staffHelp": [
    "Use the contact associated with your assigned staff account. Access depends on your staff permissions.",
    "Apne staff account wala mobile ya email use karein. Access permissions ke hisaab se milega.",
    "कर्मचारी खात्याशी जोडलेला मोबाइल किंवा ईमेल वापरा. प्रवेश परवानगीनुसार मिळेल."
  ],
  "auth.help": [
    "Sign in or create an account with a one-time code. External broker accounts are not permitted.",
    "One-time code se sign in karein ya account banayein. Independent brokers ke accounts allowed nahin hain.",
    "एकवेळ वापरता येणाऱ्या कोडने साइन इन करा किंवा खाते उघडा. स्वतंत्र दलालांची खाती अनुमत नाहीत."
  ],
  "auth.expiredSession": [
    "Your session has expired. Verify your account to return to your activity.",
    "Session khatam ho gaya. Apna account verify karke wahi kaam jaari rakhein.",
    "तुमचे सत्र संपले आहे. खाते पडताळून काम सुरू ठेवा."
  ],
  "auth.phone": [
    "Mobile number or email",
    "Mobile number ya email",
    "मोबाइल क्रमांक किंवा ईमेल"
  ],
  "auth.invalidContact": [
    "Enter a valid mobile number or email.",
    "Sahi mobile number ya email daalein.",
    "योग्य मोबाइल क्रमांक किंवा ईमेल प्रविष्ट करा."
  ],
  "auth.send": [
    "Send code",
    "Code bhejein",
    "कोड पाठवा"
  ],
  "auth.sending": [
    "Sending.",
    "Bhej rahe hain.",
    "पाठवत आहोत."
  ],
  "auth.requested": [
    "Code requested for {target}.",
    "{target} ke liye code mangaya gaya.",
    "{target} साठी कोड मागवला आहे."
  ],
  "auth.devCode": [
    "Development code:",
    "Development code:",
    "विकास कोड:"
  ],
  "auth.otpExpired": [
    "This code is no longer usable. Request a new code.",
    "Yeh code ab kaam nahin karega. Naya code mangayein.",
    "हा कोड आता वापरता येणार नाही. नवीन कोड मागवा."
  ],
  "auth.otpInvalid": [
    "The code is incorrect. Check it and try again.",
    "Code galat hai. Check karke dobara try karein.",
    "कोड चुकीचा आहे. तपासून पुन्हा प्रयत्न करा."
  ],
  "auth.rateLimit": [
    "Too many requests. Please wait before trying again.",
    "Bahut requests ho gayi hain. Thoda ruk kar dobara try karein.",
    "खूप विनंत्या झाल्या. थोडा वेळ थांबून पुन्हा प्रयत्न करा."
  ],
  "auth.sixCode": [
    "Six-digit code",
    "6 digit code",
    "सहा अंकी कोड"
  ],
  "auth.sixDigits": [
    "Enter six digits.",
    "6 digits daalein.",
    "सहा अंक प्रविष्ट करा."
  ],
  "auth.name": [
    "Full name (new accounts)",
    "Poora naam (naya account)",
    "पूर्ण नाव (नवीन खाते)"
  ],
  "auth.verify": [
    "Verify and continue",
    "Verify karke aage badhein",
    "पडताळून पुढे जा"
  ],
  "auth.verifying": [
    "Verifying.",
    "Jaanch ho rahi hai.",
    "पडताळणी होत आहे."
  ],
  "auth.change": [
    "Change contact / request a new code",
    "Contact badlein / naya code mangayein",
    "संपर्क बदला / नवीन कोड मागवा"
  ],
  "auth.restore": [
    "Restoring your secure session.",
    "Secure session restore ho raha hai.",
    "सुरक्षित सत्र पुन्हा सुरू होत आहे."
  ],
  "auth.recover": [
    "Retry session recovery",
    "Session dobara shuru karein",
    "सत्र पुन्हा सुरू करा"
  ],
  "auth.yourAccount": [
    "Your account",
    "Aapka account",
    "तुमचे खाते"
  ],
  "auth.privacy": [
    "Account and privacy",
    "Account aur privacy",
    "खाते आणि गोपनीयता"
  ],
  "auth.serviceError": [
    "The service is temporarily unavailable. Check your connection and recover safely.",
    "Service abhi uplabdh nahin hai. Connection check karke dobara try karein.",
    "सेवा तात्पुरती उपलब्ध नाही. जोडणी तपासून पुन्हा प्रयत्न करा."
  ],
  "auth.verifyError": [
    "Verification was not accepted. Check the code or request a new one.",
    "Verification nahin ho paya. Code check karein ya naya code mangayein.",
    "पडताळणी स्वीकारली नाही. कोड तपासा किंवा नवीन कोड मागवा."
  ],
  "auth.requestError": [
    "Code request was not accepted. Check your contact details.",
    "Code request accept nahin hui. Contact details check karein.",
    "कोडची विनंती स्वीकारली नाही. संपर्क माहिती तपासा."
  ],
  "auth.invalidChallenge": [
    "The server did not return a valid code challenge. Request a new code.",
    "Code confirm nahin hua. Naya code mangayein.",
    "कोडची खात्री झाली नाही. नवीन कोड मागवा."
  ],
  "owner.title": [
    "List your property",
    "Apni property list karein",
    "मालमत्ता नोंदवा"
  ],
  "owner.choose": [
    "Choose how you want to get started.",
    "Kaise shuru karna hai, chunein.",
    "कशी सुरुवात करायची ते निवडा."
  ],
  "owner.self": [
    "List it yourself",
    "Khud list karein",
    "स्वतः नोंदवा"
  ],
  "owner.start": [
    "Start a listing",
    "Listing shuru karein",
    "नोंद सुरू करा"
  ],
  "owner.drafts": [
    "My properties and drafts",
    "Meri properties aur drafts",
    "माझ्या मालमत्ता आणि मसुदे"
  ],
  "owner.assistance": [
    "Request JioGhar assistance",
    "JioGhar team ki madad lein",
    "JioGhar टीमची मदत मागा"
  ],
  "owner.assistanceUnavailable": [
    "Assisted listing intake and appointment booking are not available yet. No request or appointment has been created.",
    "Team ki madad ke liye request aur appointment abhi available nahin hain. Koi request ya appointment nahin bana hai.",
    "टीमच्या मदतीची विनंती आणि भेट नोंदणी सध्या उपलब्ध नाही. कोणतीही विनंती किंवा भेट तयार झालेली नाही."
  ],
  "owner.contactSupport": [
    "Contact support",
    "Madad ke liye sampark karein",
    "मदतीसाठी संपर्क करा"
  ],
  "owner.steps": [
    "Listing steps",
    "Listing ke steps",
    "नोंदणीचे टप्पे"
  ],
  "owner.step": [
    "Step {current} of {total}",
    "Step {current} / {total}",
    "टप्पा {current} / {total}"
  ],
  "owner.intentLocation": [
    "Transaction and location",
    "Bechna/kiraya aur ilaka",
    "व्यवहार आणि ठिकाण"
  ],
  "owner.facts": [
    "Property facts",
    "Property ki jankari",
    "मालमत्तेची माहिती"
  ],
  "owner.pricing": [
    "Pricing and charges",
    "Keemat aur charges",
    "किंमत आणि शुल्क"
  ],
  "owner.capacity": [
    "Ownership capacity",
    "Malikana haq",
    "मालकीचा अधिकार"
  ],
  "owner.disclosures": [
    "Property disclosures",
    "Property ki zaroori jankari",
    "मालमत्तेची आवश्यक माहिती"
  ],
  "owner.media": [
    "Media and privacy",
    "Photos aur privacy",
    "छायाचित्रे आणि गोपनीयता"
  ],
  "owner.documents": [
    "Document checklist",
    "Documents ki list",
    "कागदपत्रांची यादी"
  ],
  "owner.quote": [
    "Service quote and mandate",
    "Service quote aur agreement",
    "सेवा दरपत्रक आणि करार"
  ],
  "owner.preview": [
    "Listing preview",
    "Listing ka preview",
    "नोंदीचे पूर्वावलोकन"
  ],
  "owner.review": [
    "Review and submit",
    "Check karke bhejein",
    "तपासून सादर करा"
  ],
  "owner.building": [
    "Building or society",
    "Building ya society",
    "इमारत किंवा सोसायटी"
  ],
  "owner.pincode": [
    "Pincode",
    "PIN code",
    "पिन कोड"
  ],
  "owner.checkArea": [
    "Check service area",
    "Seva ka ilaka check karein",
    "सेवा क्षेत्र तपासा"
  ],
  "owner.privateUnit": [
    "Private flat / unit number",
    "Private flat / unit number",
    "खासगी फ्लॅट / युनिट क्रमांक"
  ],
  "owner.category": [
    "Property category",
    "Property ka type",
    "मालमत्तेचा प्रकार"
  ],
  "owner.headline": [
    "Public listing headline",
    "Listing ka title",
    "सार्वजनिक नोंदीचे शीर्षक"
  ],
  "owner.saveInitial": [
    "Save initial details",
    "Shuruaati jankari save karein",
    "प्राथमिक माहिती जतन करा"
  ],
  "owner.saveProgress": [
    "Save progress",
    "Ab tak ka kaam save karein",
    "प्रगती जतन करा"
  ],
  "owner.saveExit": [
    "Save and exit",
    "Save karke bahar niklein",
    "जतन करून बाहेर पडा"
  ],
  "owner.reviewRevision": [
    "Review saved revision",
    "Saved details check karein",
    "जतन केलेली आवृत्ती तपासा"
  ],
  "owner.underReview": [
    "Under review",
    "Jaanch chal rahi hai",
    "पडताळणी सुरू आहे"
  ],
  "owner.corrections": [
    "Corrections needed",
    "Sudhar chahiye",
    "दुरुस्ती आवश्यक"
  ],
  "preferences.title": [
    "Tell us about your ideal home.",
    "Apne pasandida ghar ke baare mein batayein.",
    "तुमच्या पसंतीच्या घराबद्दल सांगा."
  ],
  "preferences.locationBudget": [
    "Location, budget and bedrooms",
    "Ilaka, budget aur bedrooms",
    "परिसर, बजेट आणि बेडरूम"
  ],
  "preferences.locality": [
    "Preferred locality",
    "Pasand ka ilaka",
    "पसंतीचा परिसर"
  ],
  "preferences.bedrooms": [
    "Minimum bedrooms",
    "Kam se kam bedrooms",
    "किमान बेडरूम"
  ],
  "preferences.lifestyle": [
    "Lifestyle & home features",
    "Pasand aur ghar ki suvidhayein",
    "जीवनशैली आणि घरातील सुविधा"
  ],
  "preferences.nice": [
    "Nice to have",
    "Ho to achha",
    "असल्यास चांगले"
  ],
  "preferences.must": [
    "Must have",
    "Zaroori",
    "अत्यावश्यक"
  ],
  "preferences.find": [
    "Find matching homes",
    "Matching ghar dhundhein",
    "जुळणारी घरे शोधा"
  ],
  "preferences.savedProfiles": [
    "Saved lifestyle profiles",
    "Saved home preferences",
    "जतन केलेल्या घराच्या पसंती"
  ],
  "preferences.name": [
    "Profile name",
    "Profile ka naam",
    "प्रोफाइलचे नाव"
  ],
  "preferences.save": [
    "Save lifestyle profile",
    "Home preferences save karein",
    "घराच्या पसंती जतन करा"
  ],
  "preferences.requirements": [
    "My home preferences",
    "Meri ghar ki pasand",
    "माझ्या घराच्या पसंती"
  ],
  "staff.overview": [
    "Overview",
    "Overview",
    "आढावा"
  ],
  "staff.dashboard": [
    "Dashboard",
    "Dashboard",
    "डॅशबोर्ड"
  ],
  "staff.sales": [
    "Sales & operations",
    "Sales aur operations",
    "विक्री आणि कामकाज"
  ],
  "staff.verification": [
    "Verification & legal",
    "Jaanch aur legal",
    "पडताळणी आणि कायदेशीर"
  ],
  "staff.finance": [
    "Finance & reporting",
    "Finance aur reports",
    "वित्त आणि अहवाल"
  ],
  "staff.support": [
    "Support & compliance",
    "Madad aur compliance",
    "मदत आणि अनुपालन"
  ],
  "staff.discovery": [
    "Property search governance",
    "Property search management",
    "मालमत्ता शोध व्यवस्थापन"
  ],
  "staff.admin": [
    "Administration",
    "Administration",
    "प्रशासन"
  ],
  "staff.queue": [
    "Team work queue",
    "Team ka kaam",
    "टीमची कामे"
  ],
  "staff.find": [
    "Find a workspace",
    "Kaam ka section dhundhein",
    "कार्यक्षेत्र शोधा"
  ],
  "staff.search": [
    "Search modules",
    "Modules dhundhein",
    "विभाग शोधा"
  ],
  "staff.noResults": [
    "No matching authorized workspaces.",
    "Koi authorized section nahin mila.",
    "अधिकृत कार्यक्षेत्र सापडले नाही."
  ],
  "staff.pipeline": [
    "Deal pipeline",
    "Deals ki progress",
    "व्यवहारांची प्रगती"
  ],
  "staff.leads": [
    "Lead inbox",
    "Naye customer requests",
    "नवीन ग्राहक विनंत्या"
  ],
  "staff.fieldAgenda": [
    "Field agenda",
    "Field visits",
    "क्षेत्रीय भेटी"
  ],
  "staff.visitCalendar": [
    "Visit calendar",
    "Visit calendar",
    "भेट दिनदर्शिका"
  ],
  "staff.moderation": [
    "Listing moderation",
    "Listing review",
    "नोंद पुनरावलोकन"
  ],
  "staff.reviewQueue": [
    "Verification queue",
    "Jaanch ke liye cases",
    "पडताळणीची प्रकरणे"
  ],
  "staff.mediaReview": [
    "Media review",
    "Photos ki jaanch",
    "माध्यम पुनरावलोकन"
  ],
  "staff.propertyAttributes": [
    "Property attributes",
    "Property ki features",
    "मालमत्तेची वैशिष्ट्ये"
  ],
  "staff.matching": [
    "Matching policies",
    "Matching ke rules",
    "जुळवणीचे नियम"
  ],
  "staff.locality": [
    "Locality content",
    "Ilake ki jankari",
    "परिसराची माहिती"
  ],
  "staff.demand": [
    "Demand insights",
    "Ghar ki demand",
    "घरांची मागणी"
  ],
  "staff.configuration": [
    "Configuration",
    "Settings",
    "संरचना"
  ],
  "staff.serviceAreas": [
    "Service areas",
    "Seva ke ilake",
    "सेवा क्षेत्रे"
  ],
  "staff.permissions": [
    "Staff permissions",
    "Team permissions",
    "कर्मचारी परवानग्या"
  ],
  "staff.reports": [
    "Operational reports",
    "Kaam ki reports",
    "कामकाजाचे अहवाल"
  ],
  "staff.payments": [
    "Captured payments",
    "Mile hue payments",
    "प्राप्त देयके"
  ],
  "staff.refunds": [
    "Payment disputes",
    "Payment ke disputes",
    "देयक विवाद"
  ],
  "staff.supportQueue": [
    "Support queue",
    "Madad ke requests",
    "मदतीच्या विनंत्या"
  ],
  "staff.audit": [
    "Audit activity",
    "Audit activity",
    "लेखापरीक्षण नोंदी"
  ],
  "staff.integration": [
    "Integration health",
    "Service ki sthiti",
    "एकत्रीकरण स्थिती"
  ],
  "staff.account": [
    "Staff account",
    "Team account",
    "कर्मचारी खाते"
  ],
  "transaction.offers": [
    "My offers",
    "Mere offers",
    "माझ्या ऑफर"
  ],
  "transaction.documents": [
    "My documents",
    "Mere documents",
    "माझी कागदपत्रे"
  ],
  "transaction.fees": [
    "Fees and payments",
    "Fees aur payments",
    "शुल्क आणि देयके"
  ],
  "transaction.agreement": [
    "Service agreement",
    "Service agreement",
    "सेवा करार"
  ],
  "transaction.keys": [
    "Get your keys",
    "Apne ghar ki chaabi lein",
    "घराची चावी मिळवा"
  ],
  "transaction.support": [
    "Contact support",
    "Madad lein",
    "मदतीसाठी संपर्क करा"
  ],
  "transaction.offerPrice": [
    "Suggest a new price",
    "Nayi keemat suggest karein",
    "नवीन किंमत सुचवा"
  ],
  "transaction.loan": [
    "Home loan",
    "Home loan",
    "गृहकर्ज"
  ],
  "filters.groupLifestyle": [
    "Lifestyle",
    "Lifestyle",
    "जीवनशैली"
  ],
  "filters.parkingAccess": [
    "Parking & access",
    "Parking aur access",
    "पार्किंग व प्रवेश"
  ],
  "filters.floorPreference": [
    "Floor preference",
    "Floor ki pasand",
    "मजल्याची पसंती"
  ],
  "filters.societyAmenities": [
    "Society amenities",
    "Society ki suvidhayein",
    "सोसायटीच्या सुविधा"
  ],
  "filters.rentalPreferences": [
    "Rental preferences",
    "Kiraye ki pasand",
    "भाड्याच्या पसंती"
  ],
  "filters.bathrooms": [
    "Bathrooms",
    "Bathrooms",
    "स्नानगृहे"
  ],
  "filters.balconies": [
    "Balconies",
    "Balconies",
    "बाल्कनी"
  ],
  "filters.utilities": [
    "Utilities & work from home",
    "Suvidhayein aur work from home",
    "सुविधा आणि घरून काम"
  ],
  "filters.accessible": [
    "Accessible features",
    "Aasan entry ki suvidhayein",
    "सुलभ प्रवेश सुविधा"
  ],
  "filters.arrangement": [
    "Rental arrangement",
    "Kiraye ka arrangement",
    "भाड्याची व्यवस्था"
  ],
  "filters.lease": [
    "Lease preferences",
    "Lease ki pasand",
    "भाडेकराराची पसंती"
  ],
  "filters.moveIn": [
    "Move-in timing",
    "Shift hone ka time",
    "राहायला जाण्याची वेळ"
  ],
  "filters.nearby": [
    "Nearby places",
    "Aas-paas ki jagah",
    "जवळची ठिकाणे"
  ],
  "filters.facing": [
    "Facing",
    "Disha",
    "दिशा"
  ],
  "filters.media": [
    "Property media",
    "Property photos aur video",
    "मालमत्तेची छायाचित्रे व व्हिडिओ"
  ],
  "filters.villa": [
    "Villa",
    "Villa",
    "व्हिला"
  ],
  "filters.furnishedAny": [
    "Furnished (any)",
    "Furniture ke saath",
    "फर्निचरसह"
  ],
  "filters.wfh": [
    "WFH ready",
    "Ghar se kaam ke liye tayyar",
    "घरून कामासाठी तयार"
  ],
  "filters.covered": [
    "Covered parking",
    "Covered parking",
    "आच्छादित पार्किंग"
  ],
  "filters.open": [
    "Open parking",
    "Open parking",
    "खुले पार्किंग"
  ],
  "filters.lowFloor": [
    "Low floor (0-3)",
    "Neecha floor (0-3)",
    "खालचा मजला (०-३)"
  ],
  "filters.midFloor": [
    "Mid floor (4-10)",
    "Beech ka floor (4-10)",
    "मधला मजला (४-१०)"
  ],
  "filters.highFloor": [
    "High floor (11+)",
    "Upar ka floor (11+)",
    "वरचा मजला (११+)"
  ],
  "filters.liftShort": [
    "Lift",
    "Lift",
    "लिफ्ट"
  ],
  "filters.gym": [
    "Gym",
    "Gym",
    "व्यायामशाळा"
  ],
  "filters.pool": [
    "Pool",
    "Swimming pool",
    "जलतरण तलाव"
  ],
  "filters.garden": [
    "Garden",
    "Garden",
    "बाग"
  ],
  "filters.security": [
    "Security / CCTV",
    "Security / CCTV",
    "सुरक्षा / सीसीटीव्ही"
  ],
  "filters.play": [
    "Play area",
    "Khelne ki jagah",
    "खेळण्याचे क्षेत्र"
  ],
  "filters.noPets": [
    "No pets",
    "Pets allowed nahin",
    "पाळीव प्राण्यांना परवानगी नाही"
  ],
  "filters.smokeShort": [
    "Smoke-free",
    "Smoking-free",
    "धूम्रपानमुक्त"
  ],
  "filters.flexLease": [
    "Flexible lease",
    "Flexible lease",
    "लवचिक भाडेकरार"
  ],
  "filters.bath1": [
    "1+ bathroom",
    "1+ bathroom",
    "१+ स्नानगृह"
  ],
  "filters.bath2": [
    "2+ bathrooms",
    "2+ bathrooms",
    "२+ स्नानगृहे"
  ],
  "filters.bath3": [
    "3+ bathrooms",
    "3+ bathrooms",
    "३+ स्नानगृहे"
  ],
  "filters.noBalcony": [
    "No balcony",
    "Balcony nahin",
    "बाल्कनी नाही"
  ],
  "filters.balcony1": [
    "1+ balcony",
    "1+ balcony",
    "१+ बाल्कनी"
  ],
  "filters.balcony2": [
    "2+ balconies",
    "2+ balconies",
    "२+ बाल्कनी"
  ],
  "filters.water": [
    "Water supply",
    "Paani ki suvidha",
    "पाणीपुरवठा"
  ],
  "filters.gas": [
    "Piped gas",
    "Piped gas",
    "पाईप गॅस"
  ],
  "filters.fiber": [
    "Fiber ready",
    "Fiber internet ready",
    "फायबर इंटरनेट तयार"
  ],
  "filters.study": [
    "Study room",
    "Study room",
    "अभ्यासाची खोली"
  ],
  "filters.ramp": [
    "Ramp",
    "Ramp",
    "रॅम्प"
  ],
  "filters.accessBathroom": [
    "Accessible bathroom",
    "Aasan use wala bathroom",
    "सुलभ स्नानगृह"
  ],
  "filters.entire": [
    "Entire home",
    "Poora ghar",
    "संपूर्ण घर"
  ],
  "filters.private": [
    "Private room",
    "Private room",
    "खासगी खोली"
  ],
  "filters.shared": [
    "Shared accommodation",
    "Shared rehna",
    "सामायिक निवास"
  ],
  "filters.lease6": [
    "Listed minimum lease 6+ months",
    "Kam se kam 6 mahine lease",
    "किमान ६ महिने भाडेकरार"
  ],
  "filters.lease12": [
    "Listed minimum lease 12+ months",
    "Kam se kam 12 mahine lease",
    "किमान १२ महिने भाडेकरार"
  ],
  "filters.noLock": [
    "No lock-in",
    "Lock-in nahin",
    "लॉक-इन नाही"
  ],
  "filters.lock3": [
    "Lock-in up to 3 months",
    "3 mahine tak lock-in",
    "३ महिन्यांपर्यंत लॉक-इन"
  ],
  "filters.lock6": [
    "Lock-in up to 6 months",
    "6 mahine tak lock-in",
    "६ महिन्यांपर्यंत लॉक-इन"
  ],
  "filters.lock12": [
    "Lock-in up to 12 months",
    "12 mahine tak lock-in",
    "१२ महिन्यांपर्यंत लॉक-इन"
  ],
  "filters.ready": [
    "Ready to move",
    "Rahne ke liye tayyar",
    "राहण्यासाठी तयार"
  ],
  "filters.within30": [
    "Within 30 days",
    "30 din ke andar",
    "३० दिवसांत"
  ],
  "filters.flexDates": [
    "Flexible dates",
    "Flexible dates",
    "लवचिक तारखा"
  ],
  "filters.rail": [
    "Near railway",
    "Railway station ke paas",
    "रेल्वे स्थानकाजवळ"
  ],
  "filters.metro": [
    "Near metro",
    "Metro ke paas",
    "मेट्रोजवळ"
  ],
  "filters.schools": [
    "Nearby schools",
    "Paas ke schools",
    "जवळच्या शाळा"
  ],
  "filters.grocery": [
    "Nearby grocery",
    "Paas ki grocery",
    "जवळची किराणा दुकाने"
  ],
  "filters.parks": [
    "Nearby parks",
    "Paas ke parks",
    "जवळची उद्याने"
  ],
  "filters.north": [
    "North",
    "Uttar",
    "उत्तर"
  ],
  "filters.east": [
    "East",
    "Purab",
    "पूर्व"
  ],
  "filters.south": [
    "South",
    "Dakshin",
    "दक्षिण"
  ],
  "filters.west": [
    "West",
    "Paschim",
    "पश्चिम"
  ],
  "filters.video": [
    "Property video",
    "Property video",
    "मालमत्तेचा व्हिडिओ"
  ],
  "staff.keyCustody": [
    "Key custody",
    "Chaabi ki zimmedari",
    "चावीची देखरेख"
  ],
  "staff.risk": [
    "Broker-risk reviews",
    "Broker-risk jaanch",
    "दलाल जोखमीची पडताळणी"
  ],
  "staff.trust": [
    "Trust and abuse",
    "Trust aur misuse",
    "विश्वास आणि गैरवापर"
  ],
  "staff.appeal": [
    "Appeal review",
    "Appeal ki jaanch",
    "अपील पुनरावलोकन"
  ],
  "staff.legal": [
    "Advocate workspace",
    "Advocate ka kaam",
    "वकिलाचे कार्यक्षेत्र"
  ],
  "staff.mandate": [
    "Mandate review",
    "Service agreement ki jaanch",
    "सेवा करार पुनरावलोकन"
  ],
  "staff.contentReview": [
    "Content review",
    "Content ki jaanch",
    "मजकूर पुनरावलोकन"
  ],
  "staff.servicePlans": [
    "Service plans",
    "Service plans",
    "सेवा योजना"
  ],
  "staff.specialist": [
    "Specialist requests",
    "Specialist requests",
    "तज्ज्ञांच्या विनंत्या"
  ],
  "staff.privacy": [
    "Privacy requests",
    "Privacy requests",
    "गोपनीयता विनंत्या"
  ],
  "staff.compliance": [
    "Company compliance",
    "Company compliance",
    "कंपनी अनुपालन"
  ],
  "staff.vault": [
    "Compliance vault",
    "Compliance documents",
    "अनुपालन दस्तऐवज"
  ],
  "staff.mediaQa": [
    "Published media QA",
    "Published photos ki jaanch",
    "प्रकाशित माध्यमांची तपासणी"
  ],
  "staff.restrictions": [
    "Restriction register",
    "Restrictions ki list",
    "निर्बंध नोंदणी"
  ],
  "staff.restrictedAccounts": [
    "Restricted accounts",
    "Restricted accounts",
    "प्रतिबंधित खाती"
  ],
  "staff.society": [
    "Society requirements",
    "Society ki requirements",
    "सोसायटीच्या आवश्यकता"
  ],
  "staff.import": [
    "Authorized import",
    "Authorized import",
    "अधिकृत आयात"
  ],
  "staff.importHistory": [
    "Import history",
    "Import ki history",
    "आयात इतिहास"
  ],
  "auth.restoreFailed": [
    "Your secure session could not be restored. Check your connection.",
    "Secure session restore nahin hua. Connection check karein.",
    "सुरक्षित सत्र पुन्हा सुरू झाले नाही. जोडणी तपासा."
  ],
  "auth.reconnecting": [
    "Reconnecting.",
    "Dobara connect ho raha hai.",
    "पुन्हा जोडत आहे."
  ],
  "auth.deviceSignout": [
    "Sign out on this device",
    "Is device par sign out karein",
    "या डिव्हाइसवर साइन आउट करा"
  ],
  "auth.accountConnected": [
    "Your account is connected to JioGhar.",
    "Aapka account JioGhar se connected hai.",
    "तुमचे खाते JioGhar शी जोडले आहे."
  ],
  "auth.signoutFailed": [
    "Could not safely clear this device session. Please retry.",
    "Is device ka session safely clear nahin hua. Dobara try karein.",
    "या डिव्हाइसचे सत्र सुरक्षितपणे बंद झाले नाही. पुन्हा प्रयत्न करा."
  ],
  "auth.accountNotConfirmed": [
    "Your account could not be confirmed. Start a new sign-in.",
    "Aapka account confirm nahin hua. Dobara sign in karein.",
    "तुमच्या खात्याची खात्री झाली नाही. पुन्हा साइन इन करा."
  ],
  "owner.transaction": [
    "Transaction",
    "Bechna ya kiraya",
    "व्यवहार"
  ],
  "owner.location": [
    "Location",
    "Location",
    "ठिकाण"
  ],
  "owner.savedProperties": [
    "My saved properties",
    "Meri saved properties",
    "माझ्या जतन केलेल्या मालमत्ता"
  ],
  "owner.draftHeading": [
    "Prepare your listing and review its details before verification.",
    "Listing ki details taiyar karein aur jaanch se pehle check karein.",
    "मालमत्तेची नोंद तयार करा आणि पडताळणीपूर्वी तपशील तपासा."
  ],
  "owner.salePrice": [
    "Asking price",
    "Maangi gayi keemat",
    "मागितलेली किंमत"
  ],
  "owner.monthlyRent": [
    "Monthly rent",
    "Mahine ka kiraya",
    "मासिक भाडे"
  ],
  "owner.securityDeposit": [
    "Security deposit",
    "Security deposit",
    "सुरक्षा ठेव"
  ],
  "owner.monthlyMaintenance": [
    "Monthly maintenance",
    "Mahine ka maintenance",
    "मासिक देखभाल शुल्क"
  ],
  "owner.sole": [
    "Sole owner",
    "Ekmatra owner",
    "एकमेव मालक"
  ],
  "owner.joint": [
    "Joint owner",
    "Joint owner",
    "संयुक्त मालक"
  ],
  "owner.representative": [
    "Authorized representative",
    "Authorized representative",
    "अधिकृत प्रतिनिधी"
  ],
  "owner.inherited": [
    "Inherited property",
    "Virasat ki property",
    "वारशाने मिळालेली मालमत्ता"
  ],
  "owner.company": [
    "Company owner",
    "Company owner",
    "कंपनी मालक"
  ],
  "owner.nri": [
    "NRI owner",
    "NRI owner",
    "अनिवासी भारतीय मालक"
  ],
  "property.gallery": [
    "Property gallery",
    "Property photos",
    "मालमत्तेची छायाचित्रे"
  ],
  "property.asking": [
    "Asking amount",
    "Maangi gayi rakam",
    "मागितलेली रक्कम"
  ],
  "property.share": [
    "Share property",
    "Property share karein",
    "मालमत्ता शेअर करा"
  ],
  "property.link": [
    "Property link",
    "Property link",
    "मालमत्तेची लिंक"
  ],
  "property.costs": [
    "Understand the costs",
    "Kharch samjhein",
    "खर्च समजून घ्या"
  ],
  "property.costCheck": [
    "Check current costs",
    "Abhi ke charges check karein",
    "सध्याचे शुल्क तपासा"
  ],
  "property.quote": [
    "Quote required",
    "Quote chahiye",
    "दरपत्रक आवश्यक"
  ],
  "property.fees": [
    "Company service fees",
    "Company ki service fees",
    "कंपनीचे सेवा शुल्क"
  ],
  "property.offer": [
    "Make an offer",
    "Apni offer dein",
    "ऑफर द्या"
  ],
  "property.offerTerms": [
    "Proposed terms (optional)",
    "Aapki shartein (optional)",
    "प्रस्तावित अटी (ऐच्छिक)"
  ],
  "property.funding": [
    "Funding status",
    "Funds ki sthiti",
    "निधीची स्थिती"
  ],
  "property.chooseFunding": [
    "Choose funding status",
    "Funds ki sthiti chunein",
    "निधीची स्थिती निवडा"
  ],
  "property.timeline": [
    "Your intended timeline",
    "Aapka planned time",
    "तुमची अपेक्षित वेळ"
  ],
  "property.chooseTime": [
    "Choose a timeframe",
    "Time chunein",
    "कालावधी निवडा"
  ],
  "property.sendEnquiry": [
    "Send enquiry",
    "Apni dilchaspi bhejein",
    "आपली स्वारस्य विनंती पाठवा"
  ],
  "property.signEnquiry": [
    "Sign in to enquire",
    "Poochhne ke liye sign in karein",
    "चौकशीसाठी साइन इन करा"
  ],
  "property.signSave": [
    "Sign in to save this home",
    "Ghar save karne ke liye sign in karein",
    "घर जतन करण्यासाठी साइन इन करा"
  ],
  "preferences.priority": [
    "Priority",
    "Kitna zaroori",
    "प्राधान्य"
  ],
  "preferences.saveBasic": [
    "Save basic requirement",
    "Basic pasand save karein",
    "मूलभूत पसंती जतन करा"
  ],
  "preferences.savedRequirements": [
    "Saved requirements",
    "Saved ghar ki pasand",
    "जतन केलेल्या घराच्या पसंती"
  ],
  "preferences.finding": [
    "Finding matches.",
    "Matching ghar dhundh rahe hain.",
    "जुळणारी घरे शोधत आहोत."
  ],
  "preferences.refresh": [
    "Refresh profiles",
    "Profiles dobara dekhein",
    "प्रोफाइल पुन्हा पहा"
  ],
  "preferences.findForProfile": [
    "Find matches for this profile",
    "Is pasand ke hisaab se ghar dhundhein",
    "या पसंतीनुसार घरे शोधा"
  ],
  "preferences.continueExplore": [
    "Continue exploring",
    "Aur ghar dekhein",
    "आणखी घरे पहा"
  ],
  "preferences.unknown": [
    "More information needed",
    "Aur jankari chahiye",
    "अधिक माहिती आवश्यक"
  ],
  "preferences.confirmation": [
    "Needs confirmation",
    "Confirmation chahiye",
    "खात्री आवश्यक"
  ],
  "common.checking": [
    "Checking...",
    "Check kar rahe hain.",
    "तपासत आहोत."
  ],
  "common.validation": [
    "Check your details and try again.",
    "Details check karke dobara try karein.",
    "तपशील तपासून पुन्हा प्रयत्न करा."
  ],
  "common.serverError": [
    "The service is temporarily unavailable. Try again after checking your connection.",
    "Service abhi available nahin hai. Connection check karke dobara try karein.",
    "सेवा सध्या उपलब्ध नाही. जोडणी तपासून पुन्हा प्रयत्न करा."
  ],
  "common.noResults": [
    "No matching records.",
    "Koi matching record nahin mila.",
    "जुळणारी नोंद सापडली नाही."
  ],
  "gallery.title": [
    "Property gallery",
    "Property gallery",
    "मालमत्तेचे फोटो"
  ],
  "gallery.photos": [
    "Photos",
    "Photos",
    "फोटो"
  ],
  "gallery.plans": [
    "Floor plans",
    "Floor plans",
    "सदनिकेचे आराखडे"
  ],
  "gallery.photo": [
    "Photo",
    "Photo",
    "फोटो"
  ],
  "gallery.plan": [
    "Floor plan",
    "Floor plan",
    "आराखडा"
  ],
  "gallery.tour": [
    "360° tour",
    "360° tour",
    "३६० अंशांचा टूर"
  ],
  "gallery.video": [
    "Video",
    "Video",
    "व्हिडिओ"
  ],
  "gallery.open": [
    "Open gallery",
    "Gallery kholein",
    "फोटो उघडा"
  ],
  "gallery.fullscreen": [
    "View full screen",
    "Full screen mein dekhein",
    "पूर्ण स्क्रीनवर पाहा"
  ],
  "gallery.previous": [
    "Previous image",
    "Pichhli image",
    "मागील फोटो"
  ],
  "gallery.next": [
    "Next image",
    "Agli image",
    "पुढील फोटो"
  ],
  "gallery.position": [
    "{current} of {total}",
    "{total} mein se {current}",
    "{total} पैकी {current}"
  ],
  "gallery.select": [
    "View image {number}",
    "Image {number} dekhein",
    "फोटो {number} पाहा"
  ],
  "gallery.empty": [
    "No approved photographs available.",
    "Abhi approved photos uplabdh nahin hain.",
    "सध्या मंजूर फोटो उपलब्ध नाहीत."
  ],
  "gallery.unavailable": [
    "Approved media could not be loaded.",
    "Approved media load nahin ho saka.",
    "मंजूर फोटो लोड होऊ शकले नाहीत."
  ],
  "gallery.imageError": [
    "This image is unavailable.",
    "Yeh image uplabdh nahin hai.",
    "हा फोटो उपलब्ध नाही."
  ],
  "gallery.loading": [
    "Loading approved media…",
    "Approved media load ho raha hai.",
    "मंजूर फोटो लोड होत आहेत."
  ],
  "gallery.caption": [
    "No caption provided",
    "Caption nahin diya gaya",
    "वर्णन दिलेले नाही"
  ],
  "gallery.noPlans": [
    "No approved floor plans available.",
    "Abhi approved floor plans uplabdh nahin hain.",
    "सध्या मंजूर आराखडे उपलब्ध नाहीत."
  ],
  "gallery.noScale": [
    "Refer to the source plan; dimensions are not verified by this viewer.",
    "Source plan dekhein; yahan dimensions verify nahin kiye gaye hain.",
    "मूळ आराखडा पाहा; या दृश्यात मापांची पडताळणी केलेली नाही."
  ],
  "gallery.notSupported": [
    "This media cannot be displayed on this device.",
    "Is device par yeh media nahin dikhaya ja sakta.",
    "या उपकरणावर हे माध्यम दाखवता येत नाही."
  ],
  "gallery.zoomIn": [
    "Zoom in",
    "Bada karein",
    "मोठे करा"
  ],
  "gallery.zoomOut": [
    "Zoom out",
    "Chhota karein",
    "लहान करा"
  ],
  "gallery.resetZoom": [
    "Reset zoom",
    "Zoom reset karein",
    "मूळ आकारात पाहा"
  ],
  "gallery.cover": [
    "Cover photo",
    "Cover photo",
    "मुख्य फोटो"
  ],
  "gallery.details": [
    "Media details",
    "Media ki jankari",
    "फोटोची माहिती"
  ],
  "gallery.approved": [
    "Approved for public viewing",
    "Public ke liye approved",
    "सार्वजनिक पाहणीसाठी मंजूर"
  ],
  "gallery.refresh": [
    "Refresh gallery",
    "Gallery dobara load karein",
    "फोटो पुन्हा लोड करा"
  ],
  "gallery.metadataOnly": [
    "Tour metadata is available; an interactive preview is not included in this response.",
    "Tour ki jankari uplabdh hai; interactive preview is response mein nahin hai.",
    "टूरची माहिती उपलब्ध आहे; या प्रतिसादात संवादात्मक पूर्वदृश्य नाही."
  ],
  "nav.viewProperty": [
    "View property",
    "Property dekhein",
    "मालमत्ता पाहा"
  ],
  "nav.backWorkspace": [
    "Back to workspace",
    "Workspace par wapas",
    "कार्यस्थळावर परत जा"
  ],
  "nav.discoverProperties": [
    "Discover properties",
    "Properties dhundhein",
    "मालमत्ता शोधा"
  ],
  "nav.discoverHomes": [
    "Discover homes",
    "Ghar dhundhein",
    "घरे शोधा"
  ],
  "nav.myWorkspace": [
    "My workspace",
    "Mera workspace",
    "माझे कार्यस्थळ"
  ],
  "nav.myVisits": [
    "My visits",
    "Meri visits",
    "माझ्या भेटी"
  ],
  "nav.accountSupport": [
    "Account and support",
    "Account aur madad",
    "खाते आणि मदत"
  ],
  "nav.transactionSupport": [
    "Transaction support",
    "Transaction mein madad",
    "व्यवहारासाठी मदत"
  ],
  "nav.activity": [
    "My activity and verification",
    "Meri activity aur verification",
    "माझे व्यवहार व पडताळणी"
  ],
  "nav.propertyActivity": [
    "Property activity",
    "Property ki activity",
    "मालमत्तेचे व्यवहार"
  ],
  "nav.uploadCorrections": [
    "Uploads and corrections",
    "Uploads aur corrections",
    "अपलोड आणि दुरुस्त्या"
  ],
  "nav.financeAfter": [
    "Finance and after possession",
    "Finance aur possession ke baad",
    "वित्त आणि ताब्यानंतर"
  ],
  "nav.supportGrievances": [
    "Support and grievances",
    "Madad aur shikayatein",
    "मदत आणि तक्रारी"
  ],
  "common.category": [
    "Category",
    "Category",
    "प्रकार"
  ],
  "common.description": [
    "Description",
    "Description",
    "वर्णन"
  ],
  "common.unknown": [
    "Unknown",
    "Pata nahin",
    "अज्ञात"
  ],
  "common.select": [
    "Select",
    "Select karein",
    "निवडा"
  ],
  "common.choose": [
    "Choose",
    "Chunein",
    "निवडा"
  ],
  "common.subject": [
    "Subject",
    "Subject",
    "विषय"
  ],
  "common.assignment": [
    "Assignment",
    "Assignment",
    "कामाची नियुक्ती"
  ],
  "common.cancelSelection": [
    "Cancel selection",
    "Selection cancel karein",
    "निवड रद्द करा"
  ],
  "common.closeDetails": [
    "Close details",
    "Details band karein",
    "तपशील बंद करा"
  ],
  "common.refreshStatus": [
    "Refresh status",
    "Status dobara dekhein",
    "स्थिती पुन्हा तपासा"
  ],
  "common.recheckAccess": [
    "Recheck access",
    "Access dobara check karein",
    "प्रवेश पुन्हा तपासा"
  ],
  "common.confirmed": [
    "Confirmed",
    "Confirm ho gaya",
    "निश्चित"
  ],
  "common.unassigned": [
    "Unassigned",
    "Assign nahin kiya",
    "नियुक्त केलेले नाही"
  ],
  "common.assignedMe": [
    "Assigned to me",
    "Mujhe assign kiya",
    "मला नियुक्त केलेले"
  ],
  "common.signInContinue": [
    "Sign in to continue",
    "Aage badhne ke liye sign in karein",
    "पुढे जाण्यासाठी साइन इन करा"
  ],
  "common.loadingProperty": [
    "Loading property…",
    "Property load ho rahi hai.",
    "मालमत्ता लोड होत आहे."
  ],
  "common.loadingPropertyDot": [
    "Loading property.",
    "Property load ho rahi hai.",
    "मालमत्ता लोड होत आहे."
  ],
  "common.notAvailableYet": [
    "Not yet available",
    "Abhi uplabdh nahin",
    "अद्याप उपलब्ध नाही"
  ],
  "common.noResponse": [
    "No response.",
    "Response nahin mila.",
    "प्रतिसाद मिळाला नाही."
  ],
  "common.previous": [
    "Previous",
    "Peechhe",
    "मागे"
  ],
  "common.noCaption": [
    "No caption returned",
    "Caption nahin mila",
    "वर्णन मिळाले नाही"
  ],
  "common.dimensionsMissing": [
    "Dimensions not returned",
    "Dimensions nahin mile",
    "मापे मिळाली नाहीत"
  ],
  "common.viewChecklist": [
    "View document checklist",
    "Document checklist dekhein",
    "कागदपत्रांची यादी पाहा"
  ],
  "owner.resume": [
    "Resume saved draft",
    "Saved draft dobara kholein",
    "जतन केलेला मसुदा सुरू करा"
  ],
  "owner.exit": [
    "Exit to my properties",
    "Meri properties par wapas",
    "माझ्या मालमत्तांकडे परत जा"
  ],
  "more.owner.headline": [
    "Listing headline",
    "Listing ka title",
    "जाहिरातीचे शीर्षक"
  ],
  "owner.reload": [
    "Reload saved details",
    "Saved details dobara load karein",
    "जतन केलेले तपशील लोड करा"
  ],
  "owner.occupancy": [
    "Occupancy",
    "Rehne ki sthiti",
    "वास्तव्याची स्थिती"
  ],
  "owner.dispute": [
    "Dispute or restriction",
    "Vivaad ya restriction",
    "वाद किंवा निर्बंध"
  ],
  "owner.mortgage": [
    "Mortgage or charge",
    "Mortgage ya charge",
    "गहाण किंवा बोजा"
  ],
  "owner.declaredPresent": [
    "Declared present",
    "Maujood hone ki ghoshna",
    "असल्याचे घोषित"
  ],
  "owner.declaredAbsent": [
    "Declared absent",
    "Nahin hone ki ghoshna",
    "नसल्याचे घोषित"
  ],
  "owner.availableFrom": [
    "Available from (optional)",
    "Kab se uplabdh (optional)",
    "उपलब्धतेची तारीख (ऐच्छिक)"
  ],
  "owner.uploadSelected": [
    "Upload selected media",
    "Selected photos upload karein",
    "निवडलेले फोटो अपलोड करा"
  ],
  "owner.saveBeforeUpload": [
    "Save initial details before uploading.",
    "Upload se pehle shuruati details save karein.",
    "अपलोड करण्यापूर्वी सुरुवातीचे तपशील जतन करा."
  ],
  "owner.openChecklist": [
    "Open checklist and upload",
    "Checklist kholein aur upload karein",
    "यादी उघडा आणि अपलोड करा"
  ],
  "owner.unpublishedPreview": [
    "Unpublished preview",
    "Unpublished preview",
    "अप्रकाशित पूर्वदृश्य"
  ],
  "owner.checkMyProperties": [
    "Check My properties",
    "Meri properties dekhein",
    "माझ्या मालमत्ता पाहा"
  ],
  "property.refreshSaved": [
    "Refresh saved homes",
    "Saved ghar dobara dekhein",
    "जतन केलेली घरे पुन्हा पाहा"
  ],
  "property.savedRemove": [
    "Saved · Remove",
    "Saved · Hatayein",
    "जतन केले · काढा"
  ],
  "more.property.removeSaved": [
    "Remove from saved homes",
    "Saved ghar se hatayein",
    "जतन केलेल्या घरांतून काढा"
  ],
  "property.emptyShortlist": [
    "Your shortlist is empty",
    "Abhi shortlist khaali hai",
    "तुमची निवड यादी रिकामी आहे"
  ],
  "property.savedProperty": [
    "Saved property",
    "Saved property",
    "जतन केलेली मालमत्ता"
  ],
  "property.clearComparison": [
    "Clear comparison",
    "Comparison clear karein",
    "तुलना साफ करा"
  ],
  "property.approvedUnavailable": [
    "Approved photos not available",
    "Approved photos abhi uplabdh nahin",
    "मंजूर फोटो सध्या उपलब्ध नाहीत"
  ],
  "property.costIntro": [
    "Published asking amount and separately recorded charges.",
    "Published price aur alag se darj charges.",
    "प्रकाशित किंमत आणि स्वतंत्रपणे नोंदवलेले शुल्क."
  ],
  "property.publicUnavailable": [
    "This listing is unavailable for public viewing.",
    "Yeh listing public viewing ke liye uplabdh nahin hai.",
    "ही जाहिरात सार्वजनिक पाहणीसाठी उपलब्ध नाही."
  ],
  "property.proposedAmount": [
    "Proposed amount",
    "Proposed amount",
    "प्रस्तावित रक्कम"
  ],
  "property.expiryDate": [
    "Valid through (IST date)",
    "Kab tak valid (IST date)",
    "वैधतेची तारीख (IST)"
  ],
  "property.intendedDate": [
    "Intended date",
    "Pasand ki tareekh",
    "अपेक्षित तारीख"
  ],
  "property.offerValidity": [
    "Offer validity date",
    "Offer validity ki tareekh",
    "प्रस्तावाच्या वैधतेची तारीख"
  ],
  "property.amountValidation": [
    "Enter a positive amount in rupees with up to two decimal places.",
    "Rupees mein positive amount dalein, maximum do decimal places.",
    "रुपयांत धन रक्कम प्रविष्ट करा; जास्तीत जास्त दोन दशांश."
  ],
  "property.dateValidation": [
    "Use today's IST date or a later date for validity and the intended date.",
    "Validity aur intended date ke liye aaj ki IST date ya baad ki date chunein.",
    "वैधता व अपेक्षित तारखेसाठी आजची IST तारीख किंवा पुढील तारीख निवडा."
  ],
  "property.submitOffer": [
    "Submit non-final offer",
    "Non-final offer bhejein",
    "अंतिम नसलेला प्रस्ताव पाठवा"
  ],
  "property.enquiryHeading": [
    "Enquire about this home",
    "Is ghar ke baare mein poochhein",
    "या घराबद्दल चौकशी करा"
  ],
  "property.enquiryHelp": [
    "Tell our team when you are looking to move or buy.",
    "Team ko batayein ki kab shift ya kharidna chahte hain.",
    "तुम्हाला कधी स्थलांतर करायचे किंवा खरेदी करायची आहे ते सांगा."
  ],
  "property.timelineHint": [
    "E.g. within 30 days",
    "Jaise 30 din ke andar",
    "उदा. ३० दिवसांच्या आत"
  ],
  "property.enquiryFailed": [
    "Enquiry could not be confirmed. Check your session and retry.",
    "Enquiry confirm nahin ho saki. Session check karke dobara try karein.",
    "चौकशीची खात्री झाली नाही. सत्र तपासून पुन्हा प्रयत्न करा."
  ],
  "property.offerFailed": [
    "Offer could not be confirmed. Check My offers before retrying.",
    "Offer confirm nahin ho saka. Dobara try karne se pehle My offers check karein.",
    "प्रस्तावाची खात्री झाली नाही. पुन्हा प्रयत्नापूर्वी माझे प्रस्ताव तपासा."
  ],
  "property.offerUnknown": [
    "Offer not confirmed. Check My offers before retrying.",
    "Offer confirm nahin hua. Dobara try karne se pehle My offers check karein.",
    "प्रस्तावाची खात्री नाही. पुन्हा प्रयत्नापूर्वी माझे प्रस्ताव तपासा."
  ],
  "property.offerRecorded": [
    "Offer recorded: {status}",
    "Offer darj hua: {status}",
    "प्रस्ताव नोंदवला: {status}"
  ],
  "property.enquiryReceived": [
    "Enquiry received: {status}",
    "Enquiry mil gayi: {status}",
    "चौकशी प्राप्त: {status}"
  ],
  "property.enquiryExisting": [
    "Existing enquiry: {status}",
    "Pehle ki enquiry: {status}",
    "आधीची चौकशी: {status}"
  ],
  "property.reviewOffer": [
    "Review: {amount} through {date} IST.",
    "Review karein: {amount}, {date} IST tak.",
    "पुनरावलोकन: {amount}, {date} IST पर्यंत."
  ],
  "property.fundsAvailable": [
    "Funds available",
    "Funds uplabdh hain",
    "निधी उपलब्ध"
  ],
  "property.fundingNeeded": [
    "Financing needed",
    "Loan ki zarurat hai",
    "कर्जाची आवश्यकता"
  ],
  "property.fundingProgress": [
    "Financing in progress",
    "Loan process mein hai",
    "कर्ज प्रक्रिया सुरू"
  ],
  "property.fundingDiscuss": [
    "Prefer to discuss",
    "Baat karna pasand karenge",
    "चर्चा करणे पसंत"
  ],
  "filters.anyMeasurement": [
    "Any measurement",
    "Koi bhi measurement",
    "कोणतेही मोजमाप"
  ],
  "filters.areaMeasurement": [
    "Area measurement",
    "Area ka measurement",
    "क्षेत्रफळाचे मोजमाप"
  ],
  "filters.areaRangeInvalid": [
    "Choose an area measurement and enter a valid positive range.",
    "Area measurement chunein aur sahi positive range dalein.",
    "क्षेत्रफळाचे मोजमाप निवडा आणि वैध धन श्रेणी प्रविष्ट करा."
  ],
  "filters.priceRangeInvalid": [
    "Enter a valid price range with up to two decimal places.",
    "Sahi price range dalein, maximum do decimal places.",
    "वैध किंमत श्रेणी प्रविष्ट करा; जास्तीत जास्त दोन दशांश."
  ],
  "filters.noMin": [
    "No minimum",
    "Minimum nahin",
    "किमान मर्यादा नाही"
  ],
  "filters.noMax": [
    "No maximum",
    "Maximum nahin",
    "कमाल मर्यादा नाही"
  ],
  "filters.applied": [
    "Applied filters",
    "Lagaye gaye filters",
    "लागू केलेले फिल्टर"
  ],
  "filters.propertyFilters": [
    "Property filters",
    "Property filters",
    "मालमत्ता फिल्टर"
  ],
  "filters.configurationHint": [
    "Choose 1–3 BHK together, or select 1 RK / 4+ separately.",
    "1–3 BHK ek saath chunein, ya 1 RK / 4+ alag se chunein.",
    "१–३ BHK एकत्र निवडा किंवा १ RK / ४+ स्वतंत्रपणे निवडा."
  ],
  "more.preferences.title": [
    "Tell us about your ideal home",
    "Apne pasandida ghar ke baare mein batayein",
    "तुमच्या पसंतीच्या घराबद्दल सांगा"
  ],
  "preferences.need": [
    "Tell us what you need",
    "Apni zarurat batayein",
    "तुमच्या गरजा सांगा"
  ],
  "preferences.another": [
    "Create another requirement",
    "Ek aur requirement banayein",
    "आणखी एक गरज नोंदवा"
  ],
  "preferences.noneProfiles": [
    "No lifestyle profiles for this account.",
    "Is account mein lifestyle profiles nahin hain.",
    "या खात्यात जीवनशैली प्रोफाइल नाहीत."
  ],
  "preferences.noneRequirements": [
    "No saved requirements for this account.",
    "Is account mein saved requirements nahin hain.",
    "या खात्यात जतन केलेल्या गरजा नाहीत."
  ],
  "transaction.gates": [
    "Document gates",
    "Document ke stages",
    "कागदपत्रांचे टप्पे"
  ],
  "transaction.consideration": [
    "Agreed property consideration",
    "Property ki tai raqam",
    "मालमत्तेची ठरलेली रक्कम"
  ],
  "transaction.afterPossession": [
    "After possession",
    "Possession ke baad",
    "ताब्यानंतर"
  ],
  "transaction.dealUnavailable": [
    "Deal unavailable",
    "Deal uplabdh nahin",
    "व्यवहार उपलब्ध नाही"
  ],
  "transaction.getBillingHelp": [
    "Get billing help",
    "Billing mein madad lein",
    "बिलिंगसाठी मदत घ्या"
  ],
  "transaction.invoiceUnavailable": [
    "Invoice unavailable",
    "Invoice uplabdh nahin",
    "चलन उपलब्ध नाही"
  ],
  "transaction.documentHelp": [
    "Get document assistance",
    "Documents mein madad lein",
    "कागदपत्रांसाठी मदत घ्या"
  ],
  "transaction.handover": [
    "Handover and society transfer",
    "Handover aur society transfer",
    "ताबा व सोसायटी हस्तांतरण"
  ],
  "transaction.utilityGuide": [
    "Utility transfer guide",
    "Utility transfer guide",
    "सेवा हस्तांतरण मार्गदर्शक"
  ],
  "transaction.docAccessUnavailable": [
    "Document access unavailable",
    "Document access uplabdh nahin",
    "कागदपत्रांचा प्रवेश उपलब्ध नाही"
  ],
  "transaction.propertyVisits": [
    "Property visits",
    "Property visits",
    "मालमत्ता भेटी"
  ],
  "transaction.loanEligibility": [
    "Home loan eligibility",
    "Home loan eligibility",
    "गृहकर्ज पात्रता"
  ],
  "transaction.estimateLoan": [
    "Estimate home loan eligibility",
    "Home loan eligibility ka andaaza",
    "गृहकर्ज पात्रतेचा अंदाज"
  ],
  "transaction.planLoan": [
    "Plan your home loan",
    "Home loan plan karein",
    "गृहकर्जाचे नियोजन करा"
  ],
  "transaction.loanEstimate": [
    "Calculate indicative eligibility",
    "Eligibility ka andaaza nikalein",
    "सूचक पात्रतेचा अंदाज काढा"
  ],
  "transaction.loanUpdates": [
    "Loan application updates",
    "Loan application updates",
    "कर्ज अर्जाची अद्यतने"
  ],
  "transaction.lenderPlan": [
    "Lender planning",
    "Lender ki planning",
    "कर्जदाता नियोजन"
  ],
  "transaction.financialDetails": [
    "Your financial details",
    "Aapki financial details",
    "तुमची आर्थिक माहिती"
  ],
  "transaction.maxLoan": [
    "Estimated maximum loan",
    "Estimated maximum loan",
    "कमाल कर्जाचा अंदाज"
  ],
  "transaction.emi": [
    "Estimated monthly EMI",
    "Estimated monthly EMI",
    "अंदाजित मासिक हप्ता"
  ],
  "staff.caseActions": [
    "Case actions",
    "Case actions",
    "प्रकरणावरील कृती"
  ],
  "staff.riskRef": [
    "Risk case reference",
    "Risk case reference",
    "जोखीम प्रकरण संदर्भ"
  ],
  "staff.attributeStudio": [
    "Property attribute studio",
    "Property attributes studio",
    "मालमत्ता वैशिष्ट्यांचे व्यवस्थापन"
  ],
  "staff.listingRef": [
    "Listing reference",
    "Listing reference",
    "जाहिरात संदर्भ"
  ],
  "staff.mediaWorkspace": [
    "Media review workspace",
    "Media review workspace",
    "माध्यम पुनरावलोकन कार्यस्थळ"
  ],
  "staff.inventoryRefresh": [
    "Refresh inventory",
    "Inventory dobara load karein",
    "मालमत्ता यादी पुन्हा लोड करा"
  ],
  "staff.pendingMedia": [
    "Pending media review",
    "Media review pending",
    "माध्यम पुनरावलोकन प्रलंबित"
  ],
  "staff.inventoryQA": [
    "Published inventory QA",
    "Published inventory QA",
    "प्रकाशित मालमत्ता तपासणी"
  ],
  "staff.findReturned": [
    "Find a returned property",
    "Returned property dhundhein",
    "मिळालेली मालमत्ता शोधा"
  ],
  "staff.headlineLocality": [
    "Headline or locality",
    "Headline ya locality",
    "शीर्षक किंवा परिसर"
  ],
  "staff.inspectMedia": [
    "Inspect media",
    "Media check karein",
    "माध्यम तपासा"
  ],
  "staff.galleryMetadata": [
    "Approved gallery metadata",
    "Approved gallery ki jankari",
    "मंजूर फोटोची माहिती"
  ],
  "staff.refreshMetadata": [
    "Refresh selected metadata",
    "Selected jankari dobara load karein",
    "निवडलेली माहिती पुन्हा लोड करा"
  ],
  "staff.reviewUnavailable": [
    "Review queue not available",
    "Review queue uplabdh nahin",
    "पुनरावलोकन रांग उपलब्ध नाही"
  ],
  "staff.noPublished": [
    "No matching published inventory returned.",
    "Matching published property nahin mili.",
    "जुळणारी प्रकाशित मालमत्ता मिळाली नाही."
  ],
  "staff.galleryUnavailable": [
    "Gallery metadata unavailable.",
    "Gallery ki jankari uplabdh nahin.",
    "फोटोची माहिती उपलब्ध नाही."
  ],
  "staff.tourUnavailable": [
    "Tour metadata unavailable.",
    "Tour ki jankari uplabdh nahin.",
    "टूरची माहिती उपलब्ध नाही."
  ],
  "staff.planUnavailable": [
    "Floor plan metadata unavailable.",
    "Floor plan ki jankari uplabdh nahin.",
    "आराखड्याची माहिती उपलब्ध नाही."
  ],
  "staff.noTour": [
    "No public tour reported",
    "Public tour darj nahin",
    "सार्वजनिक टूर नोंदवलेला नाही"
  ],
  "staff.tourReported": [
    "Tour reported by API",
    "API mein tour darj hai",
    "API मध्ये टूर नोंदवला आहे"
  ],
  "staff.loadingInventory": [
    "Loading published inventory.",
    "Published properties load ho rahi hain.",
    "प्रकाशित मालमत्ता लोड होत आहेत."
  ],
  "staff.loadingGallery": [
    "Loading gallery.",
    "Gallery load ho rahi hai.",
    "फोटो लोड होत आहेत."
  ],
  "staff.loadingTour": [
    "Loading tour.",
    "Tour load ho raha hai.",
    "टूर लोड होत आहे."
  ],
  "staff.loadingPlans": [
    "Loading floor plans.",
    "Floor plans load ho rahe hain.",
    "आराखडे लोड होत आहेत."
  ],
  "status.published": [
    "Published",
    "Published",
    "प्रकाशित"
  ],
  "status.draft": [
    "Draft",
    "Draft",
    "मसुदा"
  ],
  "status.submitted": [
    "Submitted",
    "Submit kiya",
    "सादर"
  ],
  "status.approved": [
    "Approved",
    "Approved",
    "मंजूर"
  ],
  "status.rejected": [
    "Rejected",
    "Reject hua",
    "नामंजूर"
  ],
  "status.pending": [
    "Pending",
    "Pending",
    "प्रलंबित"
  ],
  "status.underReview": [
    "Under review",
    "Review mein",
    "पुनरावलोकन सुरू"
  ],
  "status.cancelled": [
    "Cancelled",
    "Cancel hua",
    "रद्द"
  ],
  "status.withdrawn": [
    "Withdrawn",
    "Wapas liya",
    "मागे घेतले"
  ],
  "status.accepted": [
    "Accepted",
    "Accept hua",
    "स्वीकारले"
  ],
  "status.expired": [
    "Expired",
    "Expire hua",
    "मुदत संपली"
  ],
  "status.rescheduled": [
    "Rescheduled",
    "Dobara schedule hua",
    "पुन्हा नियोजित"
  ],
  "status.scheduled": [
    "Scheduled",
    "Schedule kiya",
    "नियोजित"
  ],
  "status.completed": [
    "Completed",
    "Complete hua",
    "पूर्ण"
  ],
  "status.closed": [
    "Closed",
    "Band hua",
    "बंद"
  ],
  "status.open": [
    "Open",
    "Khula",
    "खुले"
  ],
  "status.failed": [
    "Failed",
    "Nahin hua",
    "अयशस्वी"
  ],
  "status.processing": [
    "Processing",
    "Process ho raha hai",
    "प्रक्रिया सुरू"
  ],
  "status.blocked": [
    "Blocked",
    "Ruka hua",
    "अवरोधित"
  ],
  "status.active": [
    "Active",
    "Active",
    "सक्रिय"
  ],
  "status.inactive": [
    "Inactive",
    "Inactive",
    "निष्क्रिय"
  ],
  "status.sale": [
    "Sale",
    "Sale",
    "विक्री"
  ],
  "status.rent": [
    "Rent",
    "Rent",
    "भाडे"
  ],
  "status.owner": [
    "Owner",
    "Owner",
    "मालक"
  ],
  "status.buyer": [
    "Buyer",
    "Buyer",
    "खरेदीदार"
  ],
  "status.tenant": [
    "Tenant",
    "Tenant",
    "भाडेकरू"
  ],
  "status.paid": [
    "Paid",
    "Paid",
    "भरले"
  ],
  "status.unpaid": [
    "Unpaid",
    "Unpaid",
    "न भरलेले"
  ],
  "status.refunded": [
    "Refunded",
    "Refund hua",
    "परतावा दिला"
  ],
  "status.verified": [
    "Verified",
    "Verified",
    "पडताळले"
  ],
  "status.notVerified": [
    "Not verified",
    "Verify nahin hua",
    "पडताळलेले नाही"
  ],
  "status.unavailable": [
    "Unavailable",
    "Uplabdh nahin",
    "अनुपलब्ध"
  ],
  "locale.syncFailed": [
    "Account language could not be synchronized.",
    "Account ki bhasha sync nahin ho saki.",
    "खात्याची भाषा समक्रमित होऊ शकली नाही."
  ],
  "locale.syncRetry": [
    "Retry language sync",
    "Bhasha sync dobara karein",
    "भाषा पुन्हा समक्रमित करा"
  ],
  "problem.session": [
    "Your session is unavailable. Sign in again.",
    "Session uplabdh nahin hai. Dobara sign in karein.",
    "सत्र उपलब्ध नाही. पुन्हा साइन इन करा."
  ],
  "problem.denied": [
    "You do not have access to this item.",
    "Is item ka access aapke paas nahin hai.",
    "या घटकाचा प्रवेश तुम्हाला नाही."
  ],
  "problem.conflict": [
    "The record changed. Refresh before trying again.",
    "Record badal gaya. Dobara try karne se pehle refresh karein.",
    "नोंद बदलली आहे. पुन्हा प्रयत्नापूर्वी अद्यतनित करा."
  ],
  "problem.request": [
    "Request could not be confirmed. Try again when the service is available.",
    "Request confirm nahin hui. Service uplabdh hone par dobara try karein.",
    "विनंतीची खात्री झाली नाही. सेवा उपलब्ध झाल्यावर पुन्हा प्रयत्न करा."
  ],
  "home.titleLead": [
    "Find a home that",
    "Apni zindagi ke liye",
    "तुमच्या जीवनशैलीला जुळणारे"
  ],
  "home.titleAccent": [
    "fits your life.",
    "sahi ghar dhundhein.",
    "घर शोधा."
  ],
  "property.featuresHeading": [
    "What this home offers",
    "Is ghar ki khaas baatein",
    "या घराची वैशिष्ट्ये"
  ],
  "preferences.matches": [
    "Matches",
    "Match hota hai",
    "जुळते"
  ],
  "preferences.notMatched": [
    "Does not match",
    "Match nahin hota",
    "जुळत नाही"
  ],
  "preferences.unconfirmed": [
    "Unconfirmed",
    "Pakka nahin",
    "अपुष्ट"
  ],
  "admin.launch.0": [
    "Customers and properties",
    "Customers aur properties",
    "ग्राहक आणि मालमत्ता"
  ],
  "admin.launch.1": [
    "Operations",
    "Operations",
    "कामकाज"
  ],
  "admin.launch.2": [
    "Commercial management",
    "Commercial management",
    "व्यावसायिक व्यवस्थापन"
  ],
  "admin.launch.3": [
    "Marketing and growth",
    "Marketing aur growth",
    "विपणन आणि वाढ"
  ],
  "admin.launch.4": [
    "Customer support",
    "Customer support",
    "ग्राहक सहाय्य"
  ],
  "admin.launch.5": [
    "Customer management",
    "Customer management",
    "ग्राहक व्यवस्थापन"
  ],
  "admin.launch.6": [
    "Owner management",
    "Owner management",
    "मालक व्यवस्थापन"
  ],
  "admin.launch.7": [
    "Owner onboarding",
    "Owner onboarding",
    "मालक नोंदणी"
  ],
  "admin.launch.8": [
    "Published properties",
    "Published properties",
    "प्रकाशित मालमत्ता"
  ],
  "admin.launch.9": [
    "Demand sourcing",
    "Ghar ki demand sourcing",
    "मागणीनुसार घर शोध"
  ],
  "admin.launch.10": [
    "Society Connect & campaigns",
    "Society Connect aur campaigns",
    "सोसायटी संपर्क आणि मोहिमा"
  ],
  "admin.launch.11": [
    "Owner referrals",
    "Owner referrals",
    "मालकांच्या शिफारसी"
  ],
  "admin.launch.12": [
    "Promotions & discounts",
    "Promotions aur discounts",
    "प्रचार आणि सवलती"
  ],
  "admin.launch.13": [
    "Refund review",
    "Refund review",
    "परतावा तपासणी"
  ],
  "admin.launch.14": [
    "Document management",
    "Document management",
    "कागदपत्र व्यवस्थापन"
  ],
  "admin.launch.15": [
    "Operating costs",
    "Operating kharch",
    "कार्य खर्च"
  ],
  "admin.launch.16": [
    "Business growth",
    "Business growth",
    "व्यवसाय वाढ"
  ],
  "admin.launch.17": [
    "Conversion funnel",
    "Conversion funnel",
    "रूपांतरण टप्पे"
  ],
  "admin.launch.18": [
    "Revenue & profitability",
    "Revenue aur profitability",
    "महसूल आणि नफा"
  ],
  "admin.launch.19": [
    "Breadcrumb",
    "Page ka rasta",
    "पृष्ठ मार्ग"
  ],
  "admin.launch.20": [
    "Search records",
    "Records khojein",
    "नोंदी शोधा"
  ],
  "admin.launch.21": [
    "All statuses",
    "Sabhi statuses",
    "सर्व स्थिती"
  ],
  "admin.launch.22": [
    "Sort by",
    "Sort karein",
    "क्रमवारी लावा"
  ],
  "admin.launch.23": [
    "Server order",
    "Server order",
    "सर्व्हरचा क्रम"
  ],
  "admin.launch.24": [
    "Name / reference",
    "Naam / reference",
    "नाव / संदर्भ"
  ],
  "admin.launch.25": [
    "Records",
    "Records",
    "नोंदी"
  ],
  "admin.launch.26": [
    "View details",
    "Details dekhein",
    "तपशील पहा"
  ],
  "admin.launch.28": [
    "Record details",
    "Record details",
    "नोंदीचा तपशील"
  ],
  "admin.launch.29": [
    "Customer activity",
    "Customer activity",
    "ग्राहक कार्य"
  ],
  "admin.launch.30": [
    "Owned listings",
    "Owned listings",
    "मालकीच्या मालमत्ता"
  ],
  "admin.launch.31": [
    "Owner intakes",
    "Owner intakes",
    "मालक विनंत्या"
  ],
  "admin.launch.32": [
    "Sourcing cases",
    "Sourcing cases",
    "घर शोध प्रकरणे"
  ],
  "admin.launch.33": [
    "Roles",
    "Roles",
    "भूमिका"
  ],
  "admin.launch.34": [
    "Reference",
    "Reference",
    "संदर्भ"
  ],
  "admin.launch.35": [
    "Transaction type",
    "Transaction type",
    "व्यवहार प्रकार"
  ],
  "admin.launch.37": [
    "Area unit",
    "Area unit",
    "क्षेत्रफळ एकक"
  ],
  "admin.launch.38": [
    "Indicative amount",
    "Andazee amount",
    "अंदाजित रक्कम"
  ],
  "admin.launch.39": [
    "Assistance requested",
    "Assistance maangi",
    "सहाय्य मागितले"
  ],
  "admin.launch.40": [
    "Source channel",
    "Source channel",
    "स्रोत माध्यम"
  ],
  "admin.launch.41": [
    "Campaign code",
    "Campaign code",
    "मोहीम कोड"
  ],
  "admin.launch.42": [
    "Follow-up",
    "Follow-up",
    "पाठपुरावा"
  ],
  "admin.launch.43": [
    "Assigned staff",
    "Assigned staff",
    "नियुक्त कर्मचारी"
  ],
  "admin.launch.44": [
    "Linked listing",
    "Linked listing",
    "जोडलेली मालमत्ता"
  ],
  "admin.launch.45": [
    "Minimum budget",
    "Minimum budget",
    "किमान बजेट"
  ],
  "admin.launch.46": [
    "Maximum budget",
    "Maximum budget",
    "कमाल बजेट"
  ],
  "admin.launch.48": [
    "Desired timing",
    "Desired timing",
    "अपेक्षित वेळ"
  ],
  "admin.launch.50": [
    "Promotion quota",
    "Promotion quota",
    "प्रचार कोटा"
  ],
  "admin.launch.51": [
    "Claims",
    "Claims",
    "दावे"
  ],
  "admin.launch.52": [
    "Effective from",
    "Kab se lagu",
    "पासून लागू"
  ],
  "admin.launch.53": [
    "Effective to",
    "Kab tak lagu",
    "पर्यंत लागू"
  ],
  "admin.launch.54": [
    "Linked intake",
    "Linked intake",
    "जोडलेली विनंती"
  ],
  "admin.launch.55": [
    "Reward approved by",
    "Reward approval kisne diya",
    "बक्षीस मंजूर करणारे"
  ],
  "admin.launch.56": [
    "Discount percent",
    "Discount percent",
    "सवलत टक्केवारी"
  ],
  "admin.launch.57": [
    "Maximum discount",
    "Maximum discount",
    "कमाल सवलत"
  ],
  "admin.launch.58": [
    "Usage quota",
    "Usage quota",
    "वापर कोटा"
  ],
  "admin.launch.59": [
    "Approved by",
    "Approved by",
    "मंजूर करणारे"
  ],
  "admin.launch.60": [
    "Invoice reference",
    "Invoice reference",
    "चलन संदर्भ"
  ],
  "admin.launch.61": [
    "Refund amount",
    "Refund amount",
    "परतावा रक्कम"
  ],
  "admin.launch.62": [
    "Case reference",
    "Case reference",
    "प्रकरण संदर्भ"
  ],
  "admin.launch.63": [
    "Variable cost",
    "Variable cost",
    "चल खर्च"
  ],
  "admin.launch.64": [
    "Incurred on",
    "Kharch ki tareekh",
    "खर्चाची तारीख"
  ],
  "admin.launch.65": [
    "Allocation basis",
    "Allocation basis",
    "वाटप आधार"
  ],
  "admin.launch.66": [
    "Growth overview",
    "Growth overview",
    "वाढीचा आढावा"
  ],
  "admin.launch.67": [
    "Active demand profiles",
    "Active demand profiles",
    "सक्रिय मागणी प्रोफाइल"
  ],
  "admin.launch.68": [
    "Closed deals",
    "Closed deals",
    "पूर्ण व्यवहार"
  ],
  "admin.launch.69": [
    "Supply funnel",
    "Supply funnel",
    "पुरवठा टप्पे"
  ],
  "admin.launch.70": [
    "Customer funnel",
    "Customer funnel",
    "ग्राहक टप्पे"
  ],
  "admin.launch.71": [
    "Channel attribution",
    "Channel attribution",
    "माध्यम योगदान"
  ],
  "admin.launch.72": [
    "Captured service revenue",
    "Captured service revenue",
    "प्राप्त सेवा महसूल"
  ],
  "admin.launch.73": [
    "Net service revenue",
    "Net service revenue",
    "निव्वळ सेवा महसूल"
  ],
  "admin.launch.74": [
    "Contribution",
    "Contribution",
    "योगदान"
  ],
  "admin.launch.75": [
    "Fixed cost",
    "Fixed cost",
    "स्थिर खर्च"
  ],
  "admin.launch.76": [
    "Illustrative operating result",
    "Indicative operating result",
    "दर्शक कार्य परिणाम"
  ],
  "admin.launch.77": [
    "Company contribution",
    "Company contribution",
    "कंपनी योगदान"
  ],
  "admin.launch.78": [
    "As of",
    "Is samay tak",
    "या वेळेपर्यंत"
  ],
  "admin.launch.79": [
    "Service package terms",
    "Service package terms",
    "सेवा पॅकेज अटी"
  ],
  "admin.launch.80": [
    "Free tier",
    "Free tier",
    "मोफत स्तर"
  ],
  "admin.launch.81": [
    "Included visits",
    "Shamil visits",
    "समाविष्ट भेटी"
  ],
  "admin.launch.82": [
    "Fee payer",
    "Fee payer",
    "शुल्क भरणारा"
  ],
  "admin.launch.83": [
    "Tax rate",
    "Tax rate",
    "कर दर"
  ],
  "admin.launch.84": [
    "Payment milestone",
    "Payment milestone",
    "देयक टप्पा"
  ],
  "admin.launch.85": [
    "Entitlements",
    "Included services",
    "समाविष्ट सेवा"
  ],
  "admin.launch.86": [
    "Additional charges",
    "Extra charges",
    "अतिरिक्त शुल्क"
  ],
  "admin.launch.87": [
    "Cancellation policy",
    "Cancellation policy",
    "रद्द करण्याचे धोरण"
  ],
  "admin.launch.88": [
    "Refund policy",
    "Refund policy",
    "परतावा धोरण"
  ],
  "admin.launch.89": [
    "Approval status",
    "Approval status",
    "मंजुरी स्थिती"
  ],
  "admin.recordCount": [
    "{shown} of {total} returned records",
    "{shown} / {total} returned records",
    "परत आलेल्या {total} नोंदींपैकी {shown}"
  ],
  "admin.page": [
    "Page {page} of {total}",
    "Page {page} / {total}",
    "पृष्ठ {page} / {total}"
  ],
  "admin.workflow.0": [
    "Toggle staff menu",
    "Staff menu kholein ya band karein",
    "कर्मचारी मेनू उघडा किंवा बंद करा"
  ],
  "admin.workflow.1": [
    "Toggle desktop navigation",
    "Desktop navigation kholein ya band karein",
    "डेस्कटॉप नेव्हिगेशन उघडा किंवा बंद करा"
  ],
  "admin.workflow.2": [
    "Staff navigation",
    "Staff navigation",
    "कर्मचारी नेव्हिगेशन"
  ],
  "admin.workflow.3": [
    "Find staff workspace",
    "Staff workspace khojein",
    "कर्मचारी कार्यक्षेत्र शोधा"
  ],
  "admin.workflow.4": [
    "Close staff menu",
    "Staff menu band karein",
    "कर्मचारी मेनू बंद करा"
  ],
  "admin.workflow.6": [
    "Sign-out could not be confirmed. Retry.",
    "Sign out confirm nahi hua. Dobara karein.",
    "साइन आउटची खात्री झाली नाही. पुन्हा प्रयत्न करा."
  ],
  "admin.workflow.7": [
    "Customer accounts and linked operational activity.",
    "Customer accounts aur linked kaam.",
    "ग्राहक खाती आणि संबंधित कार्य."
  ],
  "admin.workflow.8": [
    "Owner accounts, owned listings and acquisition activity.",
    "Owner accounts, listings aur acquisition activity.",
    "मालक खाती, त्यांच्या मालमत्ता आणि संपादन कार्य."
  ],
  "admin.workflow.9": [
    "Published inventory available to buyers and tenants.",
    "Buyers aur tenants ke liye published inventory.",
    "खरेदीदार आणि भाडेकरूंसाठी प्रकाशित मालमत्ता."
  ],
  "admin.workflow.10": [
    "Review owner intake, assistance and follow-up status.",
    "Owner intake, assistance aur follow-up dekhein.",
    "मालक विनंती, सहाय्य आणि पाठपुरावा स्थिती पहा."
  ],
  "admin.workflow.11": [
    "Review customer sourcing requirements and follow-ups.",
    "Customer requirements aur follow-ups dekhein.",
    "ग्राहकांच्या गरजा आणि पाठपुरावा पहा."
  ],
  "admin.workflow.12": [
    "Society outreach, effective dates, quotas and budgets.",
    "Society outreach, effective dates, quotas aur budgets.",
    "सोसायटी संपर्क, लागू तारखा, कोटा आणि अर्थसंकल्प."
  ],
  "admin.workflow.13": [
    "Review referral progress without exposing referred contact details.",
    "Referral progress dekhein; contact details private hain.",
    "संपर्क तपशील न दाखवता शिफारशीची प्रगती पहा."
  ],
  "admin.workflow.14": [
    "Review commercial discounts, validity periods and allocation quotas.",
    "Discounts, validity aur quotas dekhein.",
    "सवलती, वैधता कालावधी आणि कोटा पहा."
  ],
  "admin.workflow.15": [
    "Review persisted refund records and payment status.",
    "Saved refund records aur payment status dekhein.",
    "जतन केलेले परतावा रेकॉर्ड आणि देयक स्थिती पहा."
  ],
  "admin.workflow.16": [
    "Review pending document metadata, scan state and case reference.",
    "Pending document details, scan state aur case reference dekhein.",
    "प्रलंबित कागदपत्र तपशील, स्कॅन स्थिती आणि प्रकरण संदर्भ पहा."
  ],
  "admin.workflow.17": [
    "Review reported operating expenses and approval status.",
    "Operating kharch aur approval status dekhein.",
    "नोंदवलेले कार्य खर्च आणि मंजुरी स्थिती पहा."
  ],
  "admin.workflow.18": [
    "Latest 100 accounts; search and paging apply to the returned snapshot.",
    "Latest 100 accounts; search aur pages isi list par hain.",
    "नवीनतम १०० खाती; शोध आणि पृष्ठे याच यादीवर लागू आहेत."
  ],
  "admin.workflow.19": [
    "Latest 100 accounts; owner role filter is applied locally.",
    "Latest 100 accounts; owner role filter is list par hai.",
    "नवीनतम १०० खाती; मालक भूमिका फिल्टर याच यादीवर लागू आहे."
  ],
  "admin.workflow.20": [
    "Published inventory only. Staff all-status listing directory is not available.",
    "Sirf published inventory. Sab statuses ki staff directory abhi available nahi.",
    "फक्त प्रकाशित मालमत्ता. सर्व स्थितींची कर्मचारी यादी उपलब्ध नाही."
  ],
  "admin.workflow.21": [
    "Assignment and outcome changes require verified scoped workflow commands.",
    "Assignment aur outcome ke liye authorized workflow zaroori hai.",
    "नियुक्ती आणि निकाल बदलण्यासाठी अधिकृत कार्यप्रवाह आवश्यक आहे."
  ],
  "admin.workflow.22": [
    "Match linking and closure require verified scope and transition rules.",
    "Match link aur close karne ke liye verified rules zaroori hain.",
    "जुळणी जोडणे आणि बंद करण्यासाठी सत्यापित नियम आवश्यक आहेत."
  ],
  "admin.workflow.23": [
    "Activation requires verified permission evidence and independent approval.",
    "Activation ke liye permission proof aur independent approval chahiye.",
    "सक्रिय करण्यासाठी परवानगी पुरावा आणि स्वतंत्र मंजुरी आवश्यक आहे."
  ],
  "admin.workflow.24": [
    "Reward approval is unavailable until commercial policy is enforced by the server.",
    "Server commercial policy enforce kare tabhi reward approval hoga.",
    "सर्व्हरवर व्यावसायिक धोरण लागू झाल्यावरच बक्षीस मंजुरी उपलब्ध होईल."
  ],
  "admin.workflow.25": [
    "Draft and activation changes require verified pricing policy and revision checks.",
    "Draft aur activation ke liye verified pricing policy aur revision checks chahiye.",
    "मसुदा आणि सक्रियतेसाठी सत्यापित किंमत धोरण व आवृत्ती तपासणी आवश्यक आहे."
  ],
  "admin.workflow.26": [
    "Approval and payout require verified refund eligibility and provider reconciliation.",
    "Approval aur payout ke liye refund eligibility aur provider reconciliation chahiye.",
    "मंजुरी आणि रक्कम देण्यासाठी परतावा पात्रता आणि सेवा पुरवठादार पडताळणी आवश्यक आहे."
  ],
  "admin.workflow.27": [
    "Document viewing and decisions require authorized case and scanner evidence.",
    "Document dekhne aur decision ke liye case access aur scan proof chahiye.",
    "कागदपत्र पाहण्यासाठी व निर्णयासाठी प्रकरण प्रवेश आणि स्कॅन पुरावा आवश्यक आहे."
  ],
  "admin.workflow.28": [
    "Cost correction and approval require immutable revision and audit evidence.",
    "Cost correction aur approval ke liye version aur audit evidence chahiye.",
    "खर्च दुरुस्ती व मंजुरीसाठी अपरिवर्तनीय आवृत्ती आणि लेखापरीक्षण पुरावा आवश्यक आहे."
  ],
  "admin.workflow.29": [
    "Missing acquisition schema may be reported as zero by the service.",
    "Acquisition schema missing ho toh service zero dikha sakta hai.",
    "संपादन स्कीमा नसल्यास सेवा शून्य दाखवू शकते."
  ],
  "admin.workflow.30": [
    "Current acquisition and transaction totals.",
    "Current acquisition aur transaction totals.",
    "सध्याचे संपादन आणि व्यवहार एकूण."
  ],
  "admin.workflow.31": [
    "Supply, customer activity and acquisition attribution.",
    "Supply, customer activity aur acquisition source.",
    "पुरवठा, ग्राहक कार्य आणि संपादन स्रोत."
  ],
  "admin.workflow.32": [
    "Service revenue, refunds and operating costs.",
    "Service revenue, refunds aur operating costs.",
    "सेवा महसूल, परतावा आणि कार्य खर्च."
  ],
  "admin.workflow.33": [
    "Management report only; excludes property consideration and statutory tax. Costs are reported by the server; approval-only accounting is not confirmed.",
    "Sirf management report; property amount aur statutory tax shamil nahi. Server-reported costs ki approval-only accounting confirm nahi.",
    "फक्त व्यवस्थापन अहवाल; मालमत्ता किंमत आणि वैधानिक कर वगळले आहेत. सर्व्हर खर्चांमध्ये फक्त मंजूर खर्च आहेत याची खात्री नाही."
  ],
  "admin.workflow.34": [
    "Independent stage totals, not a linked cohort conversion rate.",
    "Alag stage totals hain; linked cohort conversion rate nahi.",
    "स्वतंत्र टप्प्यांची एकूण संख्या; जोडलेल्या गटाचा रूपांतरण दर नाही."
  ],
  "admin.workflow.35": [
    "Previous page",
    "Pichhla page",
    "मागील पृष्ठ"
  ],
  "admin.workflow.36": [
    "Next page",
    "Agla page",
    "पुढील पृष्ठ"
  ],
  "admin.workflow.38": [
    "No approved 360° tour is available for this listing.",
    "Is listing ke liye approved 360° tour nahi hai.",
    "या मालमत्तेसाठी मंजूर ३६०° फेरफटका उपलब्ध नाही."
  ],
  "admin.workflow.39": [
    "Tour availability could not be verified. Browse approved photos and floor plans.",
    "Tour verify nahi hua. Approved photos aur floor plans dekhein.",
    "फेरफटक्याची उपलब्धता तपासता आली नाही. मंजूर फोटो आणि आराखडे पहा."
  ],
  "admin.workflow.40": [
    "A tour is registered, but safe scene delivery is not yet verified. Browse approved photos and floor plans.",
    "Tour registered hai, lekin safe scene delivery verify nahi. Approved photos aur floor plans dekhein.",
    "फेरफटका नोंदवला आहे, पण सुरक्षित दृश्य वितरण सत्यापित नाही. मंजूर फोटो आणि आराखडे पहा."
  ],
  "admin.workflow.41": [
    "Commercial terms unavailable on the current API.",
    "Current API par commercial terms available nahi.",
    "सध्याच्या API वर व्यावसायिक अटी उपलब्ध नाहीत."
  ],
  "admin.tour.0": [
    "Open 360° tour",
    "360° tour kholein",
    "३६०° फेरफटका उघडा"
  ],
  "admin.tour.1": [
    "Drag to look around or use arrow keys",
    "Dekhne ke liye drag karein ya arrow keys use karein",
    "आजूबाजूला पाहण्यासाठी ड्रॅग करा किंवा बाण की वापरा"
  ],
  "admin.tour.2": [
    "Tour scene could not be loaded.",
    "Tour scene load nahi hua.",
    "फेरफटक्याचे दृश्य लोड झाले नाही."
  ],
  "admin.tour.3": [
    "Loading approved panorama.",
    "Approved panorama load ho raha hai.",
    "मंजूर पॅनोरामा लोड होत आहे."
  ],
  "admin.tour.4": [
    "Previous scene",
    "Pichhla scene",
    "मागील दृश्य"
  ],
  "admin.tour.5": [
    "Next scene",
    "Agla scene",
    "पुढील दृश्य"
  ],
  "admin.tour.6": [
    "Look left",
    "Baayein dekhein",
    "डावीकडे पहा"
  ],
  "admin.tour.7": [
    "Look right",
    "Daayein dekhein",
    "उजवीकडे पहा"
  ],
  "admin.tour.8": [
    "Look up",
    "Upar dekhein",
    "वर पहा"
  ],
  "admin.tour.9": [
    "Look down",
    "Neeche dekhein",
    "खाली पहा"
  ],
  "admin.tour.10": [
    "Reset view",
    "View reset",
    "दृश्य रीसेट करा"
  ],
  "admin.tour.11": [
    "Connected scenes",
    "Connected scenes",
    "जोडलेली दृश्ये"
  ],
  "admin.tour.12": [
    "New",
    "New",
    "नवीन"
  ],
  "admin.tour.13": [
    "Contacted",
    "Contact kiya",
    "संपर्क केला"
  ],
  "admin.tour.14": [
    "AssistanceScheduled",
    "Assistance scheduled",
    "सहाय्य नियोजित"
  ],
  "admin.tour.15": [
    "OwnerDraftLinked",
    "Owner draft linked",
    "मालक मसुदा जोडला"
  ],
  "admin.tour.16": [
    "EvidencePending",
    "Evidence pending",
    "पुरावा प्रलंबित"
  ],
  "admin.tour.17": [
    "IndependentReview",
    "Independent review",
    "स्वतंत्र तपासणी"
  ],
  "admin.tour.18": [
    "Qualified",
    "Qualified",
    "पात्र"
  ],
  "admin.tour.19": [
    "Searching",
    "Search chal rahi hai",
    "शोध सुरू"
  ],
  "admin.tour.20": [
    "SuitableMatchesAvailable",
    "Suitable matches available",
    "योग्य पर्याय उपलब्ध"
  ],
  "admin.tour.21": [
    "Converted",
    "Converted",
    "रूपांतरित"
  ],
  "admin.tour.22": [
    "RewardBlockedPolicy",
    "Policy ke karan reward blocked",
    "धोरणामुळे बक्षीस थांबले"
  ],
  "admin.tour.23": [
    "RewardApproved",
    "Reward approved",
    "बक्षीस मंजूर"
  ],
  "admin.tour.24": [
    "Recorded",
    "Recorded",
    "नोंदवले"
  ],
  "admin.tour.25": [
    "Corrected",
    "Corrected",
    "दुरुस्त केले"
  ],
  "admin.tour.26": [
    "Server-reported approval; not an offerable quote.",
    "Server approval status hai; ye quote nahi hai.",
    "सर्व्हरने नोंदवलेली मंजुरी; हा देऊ केलेला कोट नाही."
  ],
  "tour.title": [
    "360° tour",
    "360° tour",
    "३६०° सफर"
  ],
  "tour.open": [
    "Open 360° tour",
    "360° tour kholein",
    "३६०° सफर उघडा"
  ],
  "tour.none": [
    "No approved 360° tour is available for this listing.",
    "Is listing ka approved 360° tour abhi available nahi hai.",
    "या मालमत्तेसाठी मंजूर ३६०° सफर उपलब्ध नाही."
  ],
  "tour.nativePending": [
    "The approved tour cannot be opened on this device. Browse approved photos and floor plans.",
    "Is device par approved tour nahi khul sakta. Approved photos aur floor plans dekhein.",
    "या उपकरणावर मंजूर सफर उघडता येत नाही. मंजूर छायाचित्रे आणि आराखडे पहा."
  ],
  "tour.unavailable": [
    "Tour availability could not be verified. Browse approved photos and floor plans.",
    "Tour verify nahi hua. Approved photos aur floor plans dekhein.",
    "सफर उपलब्ध असल्याची पडताळणी झाली नाही. मंजूर छायाचित्रे आणि आराखडे पहा."
  ],
  "tour.dragHelp": [
    "Drag to look around. Pinch to zoom, or use the controls below.",
    "Ghumakar dekhein. Zoom ke liye pinch karein ya neeche ke controls use karein.",
    "आजूबाजूला पाहण्यासाठी ओढा. झूमसाठी दोन बोटे वापरा किंवा खालील नियंत्रणे वापरा."
  ],
  "tour.left": [
    "Look left",
    "Baayein dekhein",
    "डावीकडे पहा"
  ],
  "tour.right": [
    "Look right",
    "Daayein dekhein",
    "उजवीकडे पहा"
  ],
  "tour.up": [
    "Look up",
    "Upar dekhein",
    "वर पहा"
  ],
  "tour.down": [
    "Look down",
    "Neeche dekhein",
    "खाली पहा"
  ],
  "tour.scene": [
    "Scene {number}",
    "Scene {number}",
    "दृश्य {number}"
  ],
  "tour.connected": [
    "Connected scene {number}",
    "Juda hua scene {number}",
    "जोडलेले दृश्य {number}"
  ],
  "admin.context.access": [
    "Review account access",
    "Account access ki jaanch",
    "खाते प्रवेशाचे पुनरावलोकन"
  ],
  "admin.context.audit": [
    "Review recent record audit",
    "Record ki recent audit dekhein",
    "नोंदीचे अलीकडील लेखापरीक्षण पहा"
  ],
  "admin.context.filter": [
    "Filter current results",
    "Maujooda results filter karein",
    "सध्याचे निकाल गाळा"
  ],
  "admin.context.detail": [
    "Record details",
    "Record ki jankari",
    "नोंदीचा तपशील"
  ],
  "admin.context.auditBoundary": [
    "Search applies to the current audit page only.",
    "Search sirf is audit page par lagu hai.",
    "शोध फक्त सध्याच्या लेखापरीक्षण पृष्ठाला लागू आहे."
  ],
  "admin.legacy.0": [
    "Staff access and permissions",
    "Team access aur permissions",
    "कर्मचारी प्रवेश व परवानग्या"
  ],
  "admin.legacy.1": [
    "Your staff session",
    "Aapka staff session",
    "तुमचे कर्मचारी सत्र"
  ],
  "admin.legacy.2": [
    "User directory",
    "User directory",
    "वापरकर्त्यांची यादी"
  ],
  "admin.legacy.3": [
    "Find a returned account",
    "Is list mein account khojein",
    "या यादीत खाते शोधा"
  ],
  "admin.legacy.4": [
    "Name, masked number or reference",
    "Naam, masked number ya reference",
    "नाव, लपवलेला क्रमांक किंवा संदर्भ"
  ],
  "admin.legacy.5": [
    "All returned roles",
    "Sabhi returned roles",
    "परत आलेल्या सर्व भूमिका"
  ],
  "admin.legacy.6": [
    "Loading users.",
    "Users load ho rahe hain.",
    "वापरकर्ते लोड होत आहेत."
  ],
  "admin.legacy.7": [
    "Review account",
    "Account ki jaanch",
    "खाते तपासा"
  ],
  "admin.legacy.8": [
    "No matching users in the returned directory.",
    "Is list mein matching users nahi mile.",
    "या यादीत जुळणारे वापरकर्ते नाहीत."
  ],
  "admin.legacy.9": [
    "Account record",
    "Account record",
    "खात्याची नोंद"
  ],
  "admin.legacy.10": [
    "Close record",
    "Record band karein",
    "नोंद बंद करा"
  ],
  "admin.legacy.11": [
    "Retrieving account record.",
    "Account record aa raha hai.",
    "खात्याची नोंद मिळवत आहे."
  ],
  "admin.legacy.12": [
    "Active role grants",
    "Active role permissions",
    "सक्रिय भूमिका परवानग्या"
  ],
  "admin.legacy.13": [
    "No active role grants returned.",
    "Active permissions nahi mili.",
    "सक्रिय भूमिका परवानग्या मिळाल्या नाहीत."
  ],
  "admin.legacy.14": [
    "Recorded restrictions",
    "Recorded restrictions",
    "नोंदवलेले निर्बंध"
  ],
  "admin.legacy.15": [
    "No restriction records returned.",
    "Restriction records nahi mile.",
    "निर्बंधांच्या नोंदी मिळाल्या नाहीत."
  ],
  "admin.legacy.16": [
    "Recorded consents",
    "Recorded consents",
    "नोंदवलेल्या संमती"
  ],
  "admin.legacy.17": [
    "No consent records returned.",
    "Consent records nahi mile.",
    "संमतीच्या नोंदी मिळाल्या नाहीत."
  ],
  "admin.legacy.18": [
    "Search resource ID or action",
    "Resource ID ya action khojein",
    "संसाधन आयडी किंवा कृती शोधा"
  ],
  "admin.legacy.19": [
    "Loading audit records.",
    "Audit records load ho rahe hain.",
    "लेखापरीक्षण नोंदी लोड होत आहेत."
  ],
  "admin.legacy.20": [
    "No matching events among the last 100 audit entries.",
    "Last 100 audit entries mein matching events nahi mile.",
    "शेवटच्या १०० लेखापरीक्षण नोंदींत जुळणाऱ्या घटना नाहीत."
  ],
  "admin.legacy.21": [
    "Full audit activity",
    "Puri audit activity",
    "संपूर्ण लेखापरीक्षण क्रियाकलाप"
  ],
  "admin.legacy.22": [
    "Role and restriction controls require verified safeguards against unauthorized privilege escalation. No account is changed from this directory.",
    "Role ya restriction badalne ke liye verified safeguards zaroori hain. Is directory se account change nahi hota.",
    "भूमिका किंवा निर्बंध बदलण्यासाठी पडताळलेली सुरक्षा आवश्यक आहे. या यादीतून खाते बदलले जात नाही."
  ],
  "admin.legacy.23": [
    "Visit calendar and dispatch",
    "Visit calendar aur dispatch",
    "भेटींचे वेळापत्रक व पाठवणी"
  ],
  "admin.legacy.24": [
    "Appointment date (IST)",
    "Appointment date (IST)",
    "भेटीची तारीख (IST)"
  ],
  "admin.legacy.25": [
    "All dates",
    "Sabhi dates",
    "सर्व तारखा"
  ],
  "admin.legacy.26": [
    "Loading appointments.",
    "Appointments load ho rahe hain.",
    "भेटी लोड होत आहेत."
  ],
  "admin.legacy.27": [
    "No confirmed visits match this date.",
    "Is date par confirmed visit nahi hai.",
    "या तारखेसाठी खात्री झालेल्या भेटी नाहीत."
  ],
  "admin.legacy.28": [
    "Record visit outcome",
    "Visit ka outcome record karein",
    "भेटीचा निकाल नोंदवा"
  ],
  "admin.legacy.29": [
    "Review outstanding key custody",
    "Baki key custody dekhein",
    "परत न केलेल्या किल्ल्या तपासा"
  ],
  "admin.legacy.30": [
    "Key custody register",
    "Key custody register",
    "किल्ली ताबा नोंदणी"
  ],
  "admin.legacy.31": [
    "Checking unreturned keys.",
    "Unreturned keys check ho rahi hain.",
    "परत न केलेल्या किल्ल्या तपासत आहे."
  ],
  "admin.legacy.32": [
    "No outstanding keys returned by the service.",
    "Service ne baki keys nahi dikhayi.",
    "सेवेने परत करायच्या किल्ल्या दर्शविल्या नाहीत."
  ],
  "admin.legacy.33": [
    "Physical return and original documents",
    "Physical return aur original documents",
    "प्रत्यक्ष परतावा व मूळ कागदपत्रे"
  ],
  "admin.legacy.34": [
    "Payment dispute and refund review",
    "Payment dispute aur refund review",
    "देयक वाद व परतावा पुनरावलोकन"
  ],
  "admin.legacy.35": [
    "Loading billing totals.",
    "Billing totals load ho rahe hain.",
    "बिलिंगची एकूण रक्कम लोड होत आहे."
  ],
  "admin.legacy.36": [
    "Payment dispute cases",
    "Payment dispute cases",
    "देयक वादाची प्रकरणे"
  ],
  "admin.legacy.37": [
    "Loading dispute cases.",
    "Dispute cases load ho rahe hain.",
    "वादाची प्रकरणे लोड होत आहेत."
  ],
  "admin.legacy.38": [
    "No payment disputes returned.",
    "Payment disputes nahi mile.",
    "देयक वाद मिळाले नाहीत."
  ],
  "admin.legacy.39": [
    "Open all support cases",
    "Sabhi support cases kholein",
    "सर्व सहाय्य प्रकरणे उघडा"
  ],
  "admin.legacy.40": [
    "Captured service orders",
    "Captured service orders",
    "रक्कम प्राप्त सेवा ऑर्डर"
  ],
  "admin.legacy.41": [
    "Loading captured orders.",
    "Captured orders load ho rahe hain.",
    "रक्कम प्राप्त ऑर्डर लोड होत आहेत."
  ],
  "admin.legacy.42": [
    "Inspect captured payments",
    "Captured payments ki jaanch",
    "प्राप्त देयके तपासा"
  ],
  "admin.legacy.43": [
    "Billing report",
    "Billing report",
    "बिलिंग अहवाल"
  ],
  "admin.legacy.44": [
    "Account restriction register",
    "Account restriction register",
    "खाते निर्बंध नोंदणी"
  ],
  "admin.legacy.45": [
    "Loading account profile.",
    "Account profile load ho rahi hai.",
    "खाते प्रोफाइल लोड होत आहे."
  ],
  "admin.legacy.46": [
    "All assigned zones",
    "Sabhi assigned zones",
    "नेमलेली सर्व क्षेत्रे"
  ],
  "admin.legacy.47": [
    "Not recorded as lifted",
    "Lift ki entry nahi hai",
    "निर्बंध हटवल्याची नोंद नाही"
  ],
  "admin.legacy.48": [
    "Lifted",
    "Lifted",
    "हटविले"
  ],
  "admin.legacy.49": [
    "Granted",
    "Granted",
    "मंजूर"
  ],
  "admin.legacy.50": [
    "Not granted",
    "Grant nahi hua",
    "मंजूर नाही"
  ],
  "admin.legacy.51": [
    "These are server records, not a permission to restrict, restore or change access.",
    "Ye server records hain, access change karne ki permission nahi.",
    "या सर्व्हर नोंदी आहेत, प्रवेश बदलण्याची परवानगी नाही."
  ],
  "admin.legacy.52": [
    "Representative mandate review",
    "Representative mandate review",
    "प्रतिनिधी अधिकारपत्र पुनरावलोकन"
  ],
  "admin.legacy.53": [
    "Refresh activity",
    "Activity dobara load karein",
    "क्रियाकलाप पुन्हा लोड करा"
  ],
  "admin.legacy.54": [
    "Mandate review preparation",
    "Mandate review ki taiyari",
    "अधिकारपत्र पुनरावलोकन तयारी"
  ],
  "admin.legacy.55": [
    "Legal review preparation",
    "Legal review ki taiyari",
    "कायदेशीर पुनरावलोकन तयारी"
  ],
  "admin.legacy.56": [
    "Case / listing reference",
    "Case / listing reference",
    "प्रकरण / मालमत्ता संदर्भ"
  ],
  "admin.legacy.57": [
    "Scope and permitted acts checked",
    "Scope aur permitted acts check kiye",
    "व्याप्ती व अनुमत कृती तपासल्या"
  ],
  "admin.legacy.58": [
    "Validity dates and authority checked",
    "Validity dates aur authority check ki",
    "वैधता तारखा व अधिकार तपासले"
  ],
  "admin.legacy.59": [
    "Property and owner identity checked",
    "Property aur owner identity check ki",
    "मालमत्ता व मालकाची ओळख तपासली"
  ],
  "admin.legacy.60": [
    "Owner authority evidence identified",
    "Owner authority evidence pehchana",
    "मालक अधिकाराचा पुरावा ओळखला"
  ],
  "admin.legacy.61": [
    "Document versions and agreement identified",
    "Document versions aur agreement pehchane",
    "कागदपत्र आवृत्त्या व करार ओळखले"
  ],
  "admin.legacy.62": [
    "Registration / encumbrance questions identified",
    "Registration / encumbrance sawal pehchane",
    "नोंदणी / बोजा विषयक प्रश्न ओळखले"
  ],
  "admin.legacy.63": [
    "Review preparation summary",
    "Review preparation summary",
    "पुनरावलोकन तयारी सारांश"
  ],
  "admin.legacy.64": [
    "Local preparation only",
    "Sirf local taiyari",
    "फक्त स्थानिक तयारी"
  ],
  "admin.legacy.65": [
    "Recent authorized legal audit activity",
    "Recent authorized legal audit activity",
    "अलीकडील अधिकृत कायदेशीर लेखापरीक्षण"
  ],
  "admin.legacy.66": [
    "Loading audit activity.",
    "Audit activity load ho rahi hai.",
    "लेखापरीक्षण क्रियाकलाप लोड होत आहेत."
  ],
  "audit.follow.0": [
    "Governance evidence",
    "Governance evidence",
    "प्रशासन पुरावे"
  ],
  "audit.follow.1": [
    "Search server audit events with exact event, actor and IST date ranges. Inspect sanitized records and trace references.",
    "Exact event, actor aur IST date range se server audit khojein. Safe records aur trace references dekhein.",
    "अचूक घटना, कर्ता आणि IST तारीख मर्यादेनुसार सर्व्हर लेखापरीक्षण शोधा. सुरक्षित नोंदी आणि मागोवा संदर्भ तपासा."
  ],
  "audit.follow.2": [
    "Refresh page",
    "Page dobara load karein",
    "पृष्ठ पुन्हा लोड करा"
  ],
  "audit.follow.3": [
    "Server filters",
    "Server filters",
    "सर्व्हर गाळणी"
  ],
  "audit.follow.4": [
    "Exact event type",
    "Exact event type",
    "अचूक घटना प्रकार"
  ],
  "audit.follow.5": [
    "Actor reference (UUID)",
    "Actor reference (UUID)",
    "कर्ता संदर्भ (UUID)"
  ],
  "audit.follow.6": [
    "From date (IST)",
    "Is date se (IST)",
    "या तारखेपासून (IST)"
  ],
  "audit.follow.7": [
    "Through date (IST)",
    "Is date tak (IST)",
    "या तारखेपर्यंत (IST)"
  ],
  "audit.follow.8": [
    "Page size",
    "Page size",
    "पृष्ठ आकार"
  ],
  "audit.follow.9": [
    "Loading audit events",
    "Audit events load ho rahe hain",
    "लेखापरीक्षण घटना लोड होत आहेत"
  ],
  "audit.follow.10": [
    "First page",
    "Pehla page",
    "पहिले पृष्ठ"
  ],
  "audit.follow.11": [
    "Returned audit events",
    "Returned audit events",
    "परत आलेल्या लेखापरीक्षण घटना"
  ],
  "audit.follow.12": [
    "Search this page",
    "Is page mein khojein",
    "या पृष्ठात शोधा"
  ],
  "audit.follow.13": [
    "Action, resource or reference",
    "Action, resource ya reference",
    "कृती, संसाधन किंवा संदर्भ"
  ],
  "audit.follow.14": [
    "No matching events on this returned page.",
    "Is page par matching events nahi mile.",
    "या पृष्ठावर जुळणाऱ्या घटना नाहीत."
  ],
  "audit.follow.15": [
    "No total is inferred. Results are checked against the selected server filters; overlapping pages require a fresh first page.",
    "Total ka andaaza nahi lagaya gaya. Results selected server filters se check hain; overlap ho to first page refresh karein.",
    "एकूण संख्येचा अंदाज घेतलेला नाही. निकाल निवडलेल्या सर्व्हर गाळणीनुसार तपासले आहेत; पाने जुळल्यास पहिले पृष्ठ पुन्हा लोड करा."
  ],
  "audit.follow.16": [
    "Select an audit record",
    "Audit record select karein",
    "लेखापरीक्षण नोंद निवडा"
  ],
  "audit.follow.17": [
    "Inspect the sanitized event and trace reference.",
    "Safe event aur trace reference dekhein.",
    "सुरक्षित घटना आणि मागोवा संदर्भ तपासा."
  ],
  "audit.follow.18": [
    "Recorded at",
    "Record ki date aur time",
    "नोंदीची तारीख व वेळ"
  ],
  "audit.follow.19": [
    "Actor reference",
    "Actor reference",
    "कर्ता संदर्भ"
  ],
  "audit.follow.20": [
    "Resource ID",
    "Resource ID",
    "संसाधन आयडी"
  ],
  "audit.follow.21": [
    "Sanitized summary",
    "Safe summary",
    "सुरक्षित सारांश"
  ],
  "audit.follow.22": [
    "Trace reference",
    "Trace reference",
    "मागोवा संदर्भ"
  ],
  "audit.follow.23": [
    "An audit entry records an event; it is not proof of current resource state.",
    "Audit entry event record karti hai; current state ka proof nahi hai.",
    "लेखापरीक्षण नोंद घटना दर्शविते; ती चालू संसाधन स्थितीचा पुरावा नाही."
  ],
  "audit.follow.24": [
    "Enter a valid actor UUID, ordered dates and page size.",
    "Valid actor UUID, sahi date order aur page size enter karein.",
    "वैध कर्ता UUID, क्रमवार तारखा व पृष्ठ आकार प्रविष्ट करा."
  ],
  "audit.follow.count": [
    "Page {page} · {count} returned",
    "Page {page} · {count} records",
    "पृष्ठ {page} · {count} नोंदी"
  ],
  "audit.follow.25": [
    "Review your effective role grants and recent access-governance audit records.",
    "Apne current role permissions aur recent access audit records dekhein.",
    "तुमच्या चालू भूमिका परवानग्या व अलीकडील प्रवेश लेखापरीक्षण नोंदी पहा."
  ],
  "audit.follow.26": [
    "Language",
    "Bhasha",
    "भाषा"
  ],
  "role.administrator": [
    "Administrator",
    "Administrator",
    "प्रशासक"
  ],
  "role.operations": [
    "OperationsManager",
    "Operations manager",
    "कामकाज व्यवस्थापक"
  ],
  "role.legal": [
    "LegalReviewer",
    "Legal reviewer",
    "कायदेशीर पुनरावलोकक"
  ],
  "role.verification": [
    "VerificationReviewer",
    "Verification reviewer",
    "पडताळणी पुनरावलोकक"
  ],
  "role.finance": [
    "FinanceUser",
    "Finance team",
    "वित्त कर्मचारी"
  ],
  "role.relationship": [
    "RelationshipManager",
    "Relationship manager",
    "संबंध व्यवस्थापक"
  ],
  "role.field": [
    "FieldExecutive",
    "Field executive",
    "क्षेत्रीय कर्मचारी"
  ],
  "role.document": [
    "DocumentReviewer",
    "Document reviewer",
    "कागदपत्र पुनरावलोकक"
  ],
  "role.buyerTenant": [
    "BuyerTenant",
    "Buyer / tenant",
    "खरेदीदार / भाडेकरू"
  ],
  "admin.acq.next": [
    "Next action",
    "Agla action",
    "पुढील कृती"
  ],
  "admin.acq.lastNext": [
    "Last recorded next action",
    "Pehle record kiya gaya agla action",
    "पूर्वी नोंदवलेली पुढील कृती"
  ],
  "admin.acq.outcomeNotes": [
    "Outcome notes",
    "Outcome ke notes",
    "निकालाच्या नोंदी"
  ],
  "admin.acq.linked": [
    "Linked matches",
    "Judi hui properties",
    "जोडलेल्या जुळणाऱ्या मालमत्ता"
  ],
  "admin.acq.localities": [
    "Preferred localities",
    "Pasand ke areas",
    "पसंतीचे परिसर"
  ],
  "admin.acq.contact": [
    "Contact preference",
    "Contact ki pasand",
    "संपर्काची पसंती"
  ],
  "admin.acq.selectProperties": [
    "Select published properties",
    "Published properties select karein",
    "प्रकाशित मालमत्ता निवडा"
  ],
  "admin.acq.searchProperties": [
    "Search properties",
    "Properties khojein",
    "मालमत्ता शोधा"
  ],
  "admin.acq.selectedCount": [
    "{count} selected properties",
    "{count} properties select ki",
    "{count} मालमत्ता निवडल्या"
  ],
  "admin.acq.empty": [
    "No eligible published properties in the returned results.",
    "Mile results mein eligible published property nahi hai.",
    "मिळालेल्या निकालांमध्ये पात्र प्रकाशित मालमत्ता नाही."
  ],
  "admin.acq.criteria": [
    "Only returned published properties within the recorded location, intent and budget are listed.",
    "Sirf recorded location, intent aur budget mein aane wali returned published properties dikh rahi hain.",
    "नोंदवलेल्या परिसर, व्यवहाराचा प्रकार व बजेटशी जुळणाऱ्या प्राप्त प्रकाशित मालमत्ताच दिसतील."
  ],
  "admin.acq.loading": [
    "Loading published properties.",
    "Published properties load ho rahi hain.",
    "प्रकाशित मालमत्ता लोड होत आहेत."
  ],
  "admin.acq.replace": [
    "Replace previously linked properties",
    "Pehle judi properties replace karein",
    "पूर्वी जोडलेल्या मालमत्ता बदला"
  ],
  "admin.acq.link": [
    "Link matching properties",
    "Matching properties jodein",
    "जुळणाऱ्या मालमत्ता जोडा"
  ],
  "admin.acq.assignSourcing": [
    "Assign sourcing case",
    "Sourcing case assign karein",
    "शोध प्रकरण सोपवा"
  ],
  "admin.acq.closeSourcing": [
    "Close sourcing case",
    "Sourcing case band karein",
    "शोध प्रकरण बंद करा"
  ],
  "admin.acq.recordOutcome": [
    "Record outcome",
    "Outcome record karein",
    "निकाल नोंदवा"
  ],
  "admin.acq.schedule": [
    "Schedule appointment",
    "Appointment schedule karein",
    "भेट नियोजित करा"
  ],
  "admin.acq.cancelIntake": [
    "Cancel intake",
    "Intake cancel karein",
    "प्राथमिक नोंद रद्द करा"
  ],
  "admin.acq.assignIntake": [
    "Assign intake",
    "Intake assign karein",
    "प्राथमिक नोंद सोपवा"
  ],
  "admin.acq.maskedContact": [
    "Masked contact",
    "Chhupaya hua contact",
    "आंशिक संपर्क क्रमांक"
  ],
  "admin.acq.closedUnmatched": [
    "Closed unmatched",
    "Match bina band",
    "जुळणी न होता बंद"
  ],
  "admin.acq.noCandidates": [
    "Published properties could not be loaded. Retry.",
    "Published properties load nahi ho paayi. Dobara koshish karein.",
    "प्रकाशित मालमत्ता लोड झाल्या नाहीत. पुन्हा प्रयत्न करा."
  ],
  "admin.acq.invalidCandidate": [
    "Select properties from the current published results.",
    "Maujooda published results se properties select karein.",
    "सध्याच्या प्रकाशित निकालांतून मालमत्ता निवडा."
  ],
  "admin.action.submitting": [
    "Submitting.",
    "Submit ho raha hai.",
    "सादर करत आहे."
  ],
  "admin.action.staffLoading": [
    "Loading eligible staff.",
    "Eligible staff load ho rahe hain.",
    "पात्र कर्मचारी लोड होत आहेत."
  ],
  "admin.action.retryStaff": [
    "Retry staff lookup",
    "Staff lookup dobara karein",
    "कर्मचारी शोध पुन्हा करा"
  ],
  "admin.action.noStaff": [
    "No eligible staff found for this assignment.",
    "Is assignment ke liye eligible staff nahi mile.",
    "या कामासाठी पात्र कर्मचारी सापडले नाहीत."
  ],
  "admin.action.confirm": [
    "Confirm this action for the selected record. The server will validate the current state and permissions.",
    "Selected record ke liye action confirm karein. Server status aur permission validate karega.",
    "निवडलेल्या नोंदीसाठी कृतीची पुष्टी करा. सर्व्हर सद्यस्थिती व परवानग्या तपासेल."
  ],
  "admin.action.receipt": [
    "Server accepted the action. Refreshing the records.",
    "Server ne action accept kiya. Records refresh ho rahe hain.",
    "सर्व्हरने कृती स्वीकारली. नोंदी अद्ययावत होत आहेत."
  ],
  "status.acqNew": [
    "New",
    "Naya",
    "नवीन"
  ],
  "status.acqContactVerificationPending": [
    "Contact verification pending",
    "Contact verification pending",
    "संपर्क पडताळणी प्रलंबित"
  ],
  "status.acqContacted": [
    "Contacted",
    "Contact kiya",
    "संपर्क केला"
  ],
  "status.acqAssistanceScheduled": [
    "Assistance scheduled",
    "Assistance schedule hui",
    "सहाय्य भेट नियोजित"
  ],
  "status.acqOwnerDraftLinked": [
    "Owner draft linked",
    "Owner draft juda",
    "मालकाचा मसुदा जोडला"
  ],
  "status.acqEvidencePending": [
    "Evidence pending",
    "Evidence pending",
    "पुरावा प्रलंबित"
  ],
  "status.acqIndependentReview": [
    "Independent review",
    "Independent review",
    "स्वतंत्र पुनरावलोकन"
  ],
  "status.acqDuplicate": [
    "Duplicate",
    "Duplicate",
    "दुबार"
  ],
  "status.acqIneligible": [
    "Ineligible",
    "Eligible nahi",
    "अपात्र"
  ],
  "status.acqClosedWithoutListing": [
    "Closed without listing",
    "Listing bina band",
    "सूचीशिवाय बंद"
  ],
  "status.acqQualified": [
    "Qualified",
    "Qualified",
    "पात्र"
  ],
  "status.acqSearching": [
    "Searching",
    "Khoj jaari",
    "शोध सुरू"
  ],
  "status.acqSuitableMatchesAvailable": [
    "Suitable matches available",
    "Suitable matches mile",
    "योग्य जुळणी उपलब्ध"
  ],
  "status.acqCustomerReviewing": [
    "Customer reviewing",
    "Customer review kar raha hai",
    "ग्राहक पुनरावलोकन करत आहे"
  ],
  "status.acqEnquiryVisitLinked": [
    "Enquiry / visit linked",
    "Enquiry ya visit judi",
    "चौकशी / भेट जोडली"
  ],
  "status.acqConverted": [
    "Converted",
    "Converted",
    "रूपांतरित"
  ],
  "status.acqPaused": [
    "Paused",
    "Roka gaya",
    "तात्पुरते थांबवले"
  ],
  "status.acqClosedUnmatched": [
    "Closed unmatched",
    "Match bina band",
    "जुळणी न होता बंद"
  ],
  "status.acqRecorded": [
    "Recorded",
    "Record hua",
    "नोंदवले"
  ],
  "status.acqCorrected": [
    "Corrected",
    "Sudhar kiya",
    "दुरुस्त केले"
  ],
  "status.acqNormal": [
    "Normal",
    "Normal",
    "सामान्य"
  ],
  "admin.managementLocale.1": [
    "Edit customer profile",
    "Customer profile edit karein",
    "ग्राहक प्रोफाइल संपादित करा"
  ],
  "admin.managementLocale.2": [
    "Request owner correction",
    "Owner se correction maangein",
    "मालकाकडून दुरुस्ती मागवा"
  ],
  "admin.managementLocale.3": [
    "Record key issue",
    "Chaabi dene ki entry karein",
    "चावी दिल्याची नोंद करा"
  ],
  "admin.managementLocale.4": [
    "Assign legal review case",
    "Legal review case assign karein",
    "कायदेशीर पुनरावलोकन प्रकरण सोपवा"
  ],
  "admin.managementLocale.5": [
    "Create next agreement draft",
    "Agla agreement draft banayein",
    "कराराचा पुढील मसुदा तयार करा"
  ],
  "admin.managementLocale.6": [
    "Record possession details",
    "Possession details record karein",
    "ताब्याचा तपशील नोंदवा"
  ],
  "admin.managementLocale.7": [
    "Generate default Mumbai transfer checklist",
    "Default Mumbai transfer checklist banayein",
    "मुंबईची पूर्वनिर्धारित हस्तांतरण तपासणीसूची तयार करा"
  ],
  "admin.managementLocale.8": [
    "Edit service area",
    "Service area edit karein",
    "सेवा क्षेत्र संपादित करा"
  ],
  "admin.managementLocale.9": [
    "Add service area",
    "Service area jodein",
    "सेवा क्षेत्र जोडा"
  ],
  "admin.managementLocale.10": [
    "Edit master",
    "Master record edit karein",
    "मास्टर नोंद संपादित करा"
  ],
  "admin.managementLocale.11": [
    "Reactivate master",
    "Master phir activate karein",
    "मास्टर पुन्हा सक्रिय करा"
  ],
  "admin.managementLocale.12": [
    "Deactivate master",
    "Master deactivate karein",
    "मास्टर निष्क्रिय करा"
  ],
  "admin.managementLocale.13": [
    "Add master",
    "Master record jodein",
    "मास्टर नोंद जोडा"
  ],
  "admin.managementLocale.14": [
    "Approve package",
    "Package approve karein",
    "पॅकेज मंजूर करा"
  ],
  "admin.managementLocale.15": [
    "Retire package",
    "Package retire karein",
    "पॅकेज सेवेतून मागे घ्या"
  ],
  "admin.managementLocale.16": [
    "Edit policy version",
    "Policy version edit karein",
    "धोरणाची आवृत्ती संपादित करा"
  ],
  "admin.managementLocale.17": [
    "Activate version",
    "Version activate karein",
    "आवृत्ती सक्रिय करा"
  ],
  "admin.managementLocale.18": [
    "Retire version",
    "Version retire karein",
    "आवृत्ती सेवेतून मागे घ्या"
  ],
  "admin.managementLocale.19": [
    "Create policy version",
    "Policy ka version banayein",
    "धोरणाची आवृत्ती तयार करा"
  ],
  "admin.managementLocale.20": [
    "Delete point of interest",
    "Point of interest hatayein",
    "महत्त्वाचे ठिकाण हटवा"
  ],
  "admin.managementLocale.21": [
    "Create campaign",
    "Campaign banayein",
    "मोहीम तयार करा"
  ],
  "admin.managementLocale.22": [
    "Pause campaign",
    "Campaign pause karein",
    "मोहीम थांबवा"
  ],
  "admin.managementLocale.23": [
    "Activate campaign",
    "Campaign activate karein",
    "मोहीम सक्रिय करा"
  ],
  "admin.managementLocale.24": [
    "Edit campaign",
    "Campaign edit karein",
    "मोहीम संपादित करा"
  ],
  "admin.managementLocale.25": [
    "Create promotion",
    "Promotion banayein",
    "प्रचार ऑफर तयार करा"
  ],
  "admin.managementLocale.26": [
    "Retire promotion",
    "Promotion retire karein",
    "प्रचार ऑफर मागे घ्या"
  ],
  "admin.managementLocale.27": [
    "Edit promotion",
    "Promotion edit karein",
    "प्रचार ऑफर संपादित करा"
  ],
  "admin.managementLocale.28": [
    "Activate promotion",
    "Promotion activate karein",
    "प्रचार ऑफर सक्रिय करा"
  ],
  "admin.managementLocale.29": [
    "Record operating cost",
    "Operating cost record karein",
    "परिचालन खर्च नोंदवा"
  ],
  "admin.managementLocale.30": [
    "Correct cost",
    "Cost correction karein",
    "खर्च दुरुस्त करा"
  ],
  "admin.managementLocale.31": [
    "Approve cost",
    "Cost approve karein",
    "खर्च मंजूर करा"
  ],
  "admin.managementLocale.32": [
    "Decline referral",
    "Referral decline karein",
    "संदर्भ विनंती नाकारा"
  ],
  "admin.managementLocale.33": [
    "Approve referral reward",
    "Referral reward approve karein",
    "संदर्भ बक्षीस मंजूर करा"
  ],
  "admin.managementLocale.34": [
    "Approve refund",
    "Refund approve karein",
    "परतावा मंजूर करा"
  ],
  "admin.managementLocale.35": [
    "Accept document",
    "Document accept karein",
    "दस्तऐवज स्वीकारा"
  ],
  "admin.managementLocale.36": [
    "Return document",
    "Document wapas bhejein",
    "दस्तऐवज परत पाठवा"
  ],
  "admin.managementLocale.37": [
    "Approve media",
    "Media approve karein",
    "माध्यम सामग्री मंजूर करा"
  ],
  "admin.managementLocale.38": [
    "Reject media",
    "Media reject karein",
    "माध्यम सामग्री नाकारा"
  ],
  "admin.managementLocale.39": [
    "Reopen ticket",
    "Ticket dobara kholein",
    "तिकीट पुन्हा उघडा"
  ],
  "admin.managementLocale.40": [
    "Record escalation note",
    "Escalation note record karein",
    "तक्रार वरिष्ठांकडे पाठवल्याची नोंद करा"
  ],
  "admin.managementLocale.41": [
    "Assign ticket",
    "Ticket assign karein",
    "तिकीट सोपवा"
  ],
  "admin.managementLocale.42": [
    "Resolve ticket",
    "Ticket resolve karein",
    "तिकीट निकाली काढा"
  ],
  "admin.managementLocale.43": [
    "Record activity note",
    "Activity note record karein",
    "कार्याची नोंद करा"
  ],
  "admin.managementLocale.44": [
    "Update lead status",
    "Lead status update karein",
    "संभाव्य ग्राहकाची स्थिती अद्ययावत करा"
  ],
  "admin.managementLocale.45": [
    "Edit account",
    "Account edit karein",
    "खाते संपादित करा"
  ],
  "admin.managementLocale.46": [
    "Grant role",
    "Role dein",
    "भूमिका प्रदान करा"
  ],
  "admin.managementLocale.47": [
    "Revoke role",
    "Role wapas lein",
    "भूमिका रद्द करा"
  ],
  "admin.managementLocale.48": [
    "Revoke sessions",
    "Sessions revoke karein",
    "सत्रे रद्द करा"
  ],
  "admin.managementLocale.49": [
    "Add staff account",
    "Staff account jodein",
    "कर्मचारी खाते जोडा"
  ],
  "admin.managementLocale.50": [
    "Lift restriction",
    "Restriction hatayein",
    "निर्बंध हटवा"
  ],
  "admin.managementLocale.51": [
    "Record risk decision",
    "Risk decision record karein",
    "जोखीम निर्णय नोंदवा"
  ],
  "admin.managementLocale.52": [
    "Decide appeal",
    "Appeal par decision lein",
    "अपीलवर निर्णय घ्या"
  ],
  "admin.managementLocale.53": [
    "Assign and confirm visit",
    "Visit assign aur confirm karein",
    "भेट सोपवा आणि निश्चित करा"
  ],
  "admin.managementLocale.54": [
    "Cancel visit",
    "Visit cancel karein",
    "भेट रद्द करा"
  ],
  "admin.managementLocale.55": [
    "Reschedule visit",
    "Visit reschedule karein",
    "भेटीची वेळ बदला"
  ],
  "admin.managementLocale.56": [
    "Record rental exit note",
    "Rental exit note record karein",
    "भाडेकरारातून बाहेर पडण्याची नोंद करा"
  ],
  "admin.managementLocale.57": [
    "Record key return",
    "Chaabi wapas lene ki entry",
    "चावी परत घेतल्याची नोंद करा"
  ],
  "admin.managementLocale.58": [
    "Attach evidence reference",
    "Evidence reference jodein",
    "पुरावा संदर्भ जोडा"
  ],
  "admin.managementLocale.59": [
    "Add compliance record",
    "Compliance record jodein",
    "अनुपालन नोंद जोडा"
  ],
  "admin.managementLocale.60": [
    "Record privacy decision",
    "Privacy decision record karein",
    "गोपनीयता निर्णय नोंदवा"
  ],
  "admin.managementLocale.61": [
    "Execute validated import",
    "Validated import chalayein",
    "तपासलेली आयात अमलात आणा"
  ],
  "admin.managementLocale.62": [
    "Restrict account",
    "Account par restriction lagayein",
    "खात्यावर निर्बंध लावा"
  ],
  "admin.managementLocale.63": [
    "Starts (IST)",
    "Shuru (IST)",
    "प्रारंभ (IST)"
  ],
  "admin.managementLocale.64": [
    "Ends (IST)",
    "Khatam (IST)",
    "समाप्ती (IST)"
  ],
  "admin.managementLocale.65": [
    "Package code",
    "Package code",
    "पॅकेज कोड"
  ],
  "admin.managementLocale.66": [
    "Package name",
    "Package ka naam",
    "पॅकेजचे नाव"
  ],
  "admin.managementLocale.67": [
    "Base fee (₹)",
    "Base fee (₹)",
    "मूळ शुल्क (₹)"
  ],
  "admin.managementLocale.68": [
    "Tax rate (%)",
    "Tax rate (%)",
    "कर दर (%)"
  ],
  "admin.managementLocale.69": [
    "Fee trigger milestone",
    "Fee lagu hone ka milestone",
    "शुल्क लागू होण्याचा टप्पा"
  ],
  "admin.managementLocale.70": [
    "Free service tier",
    "Free service tier",
    "मोफत सेवा स्तर"
  ],
  "admin.managementLocale.71": [
    "Included services (JSON)",
    "Included services (JSON)",
    "समाविष्ट सेवा (JSON)"
  ],
  "admin.managementLocale.72": [
    "Additional charges (JSON)",
    "Additional charges (JSON)",
    "अतिरिक्त शुल्क (JSON)"
  ],
  "admin.managementLocale.73": [
    "Effective from (IST)",
    "Kab se lagu (IST)",
    "लागू दिनांक (IST)"
  ],
  "admin.managementLocale.74": [
    "Effective to (IST)",
    "Kab tak lagu (IST)",
    "लागू अंतिम दिनांक (IST)"
  ],
  "admin.managementLocale.75": [
    "Full name",
    "Poora naam",
    "पूर्ण नाव"
  ],
  "admin.managementLocale.76": [
    "New email (optional)",
    "Naya email (optional)",
    "नवीन ईमेल (ऐच्छिक)"
  ],
  "admin.managementLocale.77": [
    "Preferred language",
    "Pasand ki bhasha",
    "पसंतीची भाषा"
  ],
  "admin.managementLocale.78": [
    "Specific correction needed",
    "Zaroori correction ka detail",
    "आवश्यक दुरुस्तीचा तपशील"
  ],
  "admin.managementLocale.79": [
    "Physical key description",
    "Asli chaabi ka detail",
    "प्रत्यक्ष चावीचे वर्णन"
  ],
  "admin.managementLocale.80": [
    "Eligible legal reviewer",
    "Eligible legal reviewer",
    "पात्र कायदेशीर पुनरावलोकनकर्ता"
  ],
  "admin.managementLocale.81": [
    "Existing agreement template",
    "Existing agreement template",
    "विद्यमान करार नमुना"
  ],
  "admin.managementLocale.82": [
    "Possession date",
    "Possession date",
    "ताब्याचा दिनांक"
  ],
  "admin.managementLocale.83": [
    "Meter readings (JSON)",
    "Meter readings (JSON)",
    "मीटर नोंदी (JSON)"
  ],
  "admin.managementLocale.84": [
    "Handover inventory (JSON)",
    "Handover inventory (JSON)",
    "हस्तांतरण वस्तुसूची (JSON)"
  ],
  "admin.managementLocale.85": [
    "Service area name",
    "Service area ka naam",
    "सेवा क्षेत्राचे नाव"
  ],
  "admin.managementLocale.86": [
    "City",
    "Shehar",
    "शहर"
  ],
  "admin.managementLocale.87": [
    "PIN codes",
    "PIN codes",
    "पिन कोड"
  ],
  "admin.managementLocale.88": [
    "Opening hour (IST)",
    "Khulne ka samay (IST)",
    "उघडण्याची वेळ (IST)"
  ],
  "admin.managementLocale.89": [
    "Closing hour (IST)",
    "Band hone ka samay (IST)",
    "बंद होण्याची वेळ (IST)"
  ],
  "admin.managementLocale.90": [
    "Accept new service requests",
    "Nayi service requests accept karein",
    "नवीन सेवा विनंत्या स्वीकारा"
  ],
  "admin.managementLocale.91": [
    "Area code",
    "Area code",
    "क्षेत्र कोड"
  ],
  "admin.managementLocale.92": [
    "Display name",
    "Dikhne wala naam",
    "प्रदर्शित नाव"
  ],
  "admin.managementLocale.93": [
    "Metadata (JSON)",
    "Metadata (JSON)",
    "मेटाडेटा (JSON)"
  ],
  "admin.managementLocale.94": [
    "Effective date",
    "Lagu hone ki date",
    "लागू दिनांक"
  ],
  "admin.managementLocale.95": [
    "Code",
    "Code",
    "कोड"
  ],
  "admin.managementLocale.96": [
    "Society code",
    "Society code",
    "सोसायटी कोड"
  ],
  "admin.managementLocale.97": [
    "Society name",
    "Society ka naam",
    "सोसायटीचे नाव"
  ],
  "admin.managementLocale.98": [
    "Transfer fee (₹)",
    "Transfer fee (₹)",
    "हस्तांतरण शुल्क (₹)"
  ],
  "admin.managementLocale.99": [
    "Timeline (days)",
    "Timeline (din)",
    "कालावधी (दिवस)"
  ],
  "admin.managementLocale.100": [
    "Transfer requirements (JSON)",
    "Transfer requirements (JSON)",
    "हस्तांतरण आवश्यकता (JSON)"
  ],
  "admin.managementLocale.101": [
    "Minimum coverage (%)",
    "Minimum coverage (%)",
    "किमान कव्हरेज (%)"
  ],
  "admin.managementLocale.102": [
    "Attribute weights (JSON)",
    "Attribute weights (JSON)",
    "गुणधर्मांचे वजन (JSON)"
  ],
  "admin.managementLocale.103": [
    "Policy code",
    "Policy code",
    "धोरण कोड"
  ],
  "admin.managementLocale.104": [
    "Name",
    "Naam",
    "नाव"
  ],
  "admin.managementLocale.105": [
    "Latitude",
    "Latitude",
    "अक्षांश"
  ],
  "admin.managementLocale.106": [
    "Longitude",
    "Longitude",
    "रेखांश"
  ],
  "admin.managementLocale.107": [
    "Source attribution",
    "Source ka reference",
    "स्रोत निर्देश"
  ],
  "admin.managementLocale.108": [
    "Service area code",
    "Service area code",
    "सेवा क्षेत्र कोड"
  ],
  "admin.managementLocale.109": [
    "Landing route",
    "Landing route",
    "प्रवेश मार्ग"
  ],
  "admin.managementLocale.110": [
    "Budget (INR)",
    "Budget (INR)",
    "बजेट (INR)"
  ],
  "admin.managementLocale.111": [
    "Permission evidence reference",
    "Permission evidence reference",
    "परवानगी पुरावा संदर्भ"
  ],
  "admin.managementLocale.112": [
    "Channel",
    "Channel",
    "माध्यम"
  ],
  "admin.managementLocale.113": [
    "Discount (%)",
    "Discount (%)",
    "सवलत (%)"
  ],
  "admin.managementLocale.114": [
    "Maximum discount (INR)",
    "Maximum discount (INR)",
    "कमाल सवलत (INR)"
  ],
  "admin.managementLocale.115": [
    "Promotion code",
    "Promotion code",
    "प्रचार ऑफर कोड"
  ],
  "admin.managementLocale.116": [
    "Related case reference",
    "Juda hua case reference",
    "संबंधित प्रकरण संदर्भ"
  ],
  "admin.managementLocale.117": [
    "Cost category",
    "Cost category",
    "खर्च प्रकार"
  ],
  "admin.managementLocale.118": [
    "Amount (₹)",
    "Rakam (₹)",
    "रक्कम (₹)"
  ],
  "admin.managementLocale.119": [
    "Corrected amount (INR)",
    "Corrected amount (INR)",
    "दुरुस्त रक्कम (INR)"
  ],
  "admin.managementLocale.120": [
    "Reason",
    "Wajah",
    "कारण"
  ],
  "admin.managementLocale.121": [
    "Eligible staff",
    "Eligible staff",
    "पात्र कर्मचारी"
  ],
  "admin.managementLocale.122": [
    "Follow-up (IST)",
    "Follow-up (IST)",
    "पाठपुरावा (IST)"
  ],
  "admin.managementLocale.123": [
    "Appointment (IST)",
    "Appointment (IST)",
    "भेट (IST)"
  ],
  "admin.managementLocale.124": [
    "Notes",
    "Notes",
    "नोंदी"
  ],
  "admin.managementLocale.125": [
    "Outcome",
    "Natija",
    "निकाल"
  ],
  "admin.managementLocale.126": [
    "Relationship manager",
    "Relationship manager",
    "संबंध व्यवस्थापक"
  ],
  "admin.managementLocale.127": [
    "Review reason",
    "Review ki wajah",
    "पुनरावलोकनाचे कारण"
  ],
  "admin.managementLocale.128": [
    "Specific correction reason",
    "Correction ki specific wajah",
    "दुरुस्तीचे विशिष्ट कारण"
  ],
  "admin.managementLocale.129": [
    "Review notes",
    "Review notes",
    "पुनरावलोकन नोंदी"
  ],
  "admin.managementLocale.130": [
    "Resolution notes",
    "Resolution notes",
    "निराकरण नोंदी"
  ],
  "admin.managementLocale.131": [
    "Activity note",
    "Activity note",
    "कार्याची नोंद"
  ],
  "admin.managementLocale.132": [
    "Lead status",
    "Lead status",
    "संभाव्य ग्राहकाची स्थिती"
  ],
  "admin.managementLocale.133": [
    "Email (optional)",
    "Email (optional)",
    "ईमेल (ऐच्छिक)"
  ],
  "admin.managementLocale.134": [
    "Role",
    "Role",
    "भूमिका"
  ],
  "admin.managementLocale.135": [
    "Service zone code",
    "Service zone code",
    "सेवा क्षेत्र कोड"
  ],
  "admin.managementLocale.136": [
    "Role to revoke",
    "Hatane wala role",
    "रद्द करायची भूमिका"
  ],
  "admin.managementLocale.137": [
    "Mobile number",
    "Mobile number",
    "मोबाइल क्रमांक"
  ],
  "admin.managementLocale.138": [
    "Email",
    "Email",
    "ईमेल"
  ],
  "admin.managementLocale.139": [
    "Staff role",
    "Staff role",
    "कर्मचारी भूमिका"
  ],
  "admin.managementLocale.140": [
    "Decision",
    "Decision",
    "निर्णय"
  ],
  "admin.managementLocale.141": [
    "Evidence and decision reason",
    "Evidence aur decision ki wajah",
    "पुरावा आणि निर्णयाचे कारण"
  ],
  "admin.managementLocale.142": [
    "Field executive",
    "Field executive",
    "क्षेत्रीय कर्मचारी"
  ],
  "admin.managementLocale.143": [
    "Cancellation reason",
    "Cancel karne ki wajah",
    "रद्द करण्याचे कारण"
  ],
  "admin.managementLocale.144": [
    "Actual exit date",
    "Actual exit date",
    "प्रत्यक्ष बाहेर पडण्याचा दिनांक"
  ],
  "admin.managementLocale.145": [
    "Deposit claim (₹)",
    "Deposit claim (₹)",
    "ठेव रक्कम दावा (₹)"
  ],
  "admin.managementLocale.146": [
    "Claim reason",
    "Claim ki wajah",
    "दाव्याचे कारण"
  ],
  "admin.managementLocale.147": [
    "Stored evidence reference",
    "Stored evidence reference",
    "साठवलेल्या पुराव्याचा संदर्भ"
  ],
  "admin.managementLocale.148": [
    "Document kind",
    "Document ka type",
    "दस्तऐवजाचा प्रकार"
  ],
  "admin.managementLocale.149": [
    "Legal entity name",
    "Legal entity ka naam",
    "कायदेशीर संस्थेचे नाव"
  ],
  "admin.managementLocale.150": [
    "Registration number",
    "Registration number",
    "नोंदणी क्रमांक"
  ],
  "admin.managementLocale.151": [
    "Permitted geography",
    "Allowed geography",
    "परवानगी असलेला भौगोलिक क्षेत्र"
  ],
  "admin.managementLocale.152": [
    "Expiry date",
    "Expiry date",
    "मुदत समाप्ती दिनांक"
  ],
  "admin.managementLocale.153": [
    "Mandatory for paid transactions",
    "Paid transactions ke liye mandatory",
    "सशुल्क व्यवहारांसाठी अनिवार्य"
  ],
  "admin.managementLocale.154": [
    "Explanation",
    "Samjhaav",
    "स्पष्टीकरण"
  ],
  "admin.managementLocale.155": [
    "Owner consent independently verified",
    "Owner ki consent independently verify ki",
    "मालकाची संमती स्वतंत्रपणे पडताळली"
  ],
  "admin.managementLocale.156": [
    "Approval notes",
    "Approval notes",
    "मंजुरी नोंदी"
  ],
  "admin.managementLocale.157": [
    "I independently inspected the authorized document and verified this version.",
    "Maine authorized document independently inspect karke ye version verify kiya hai.",
    "मी अधिकृत दस्तऐवज स्वतंत्रपणे तपासून ही आवृत्ती पडताळली आहे."
  ],
  "admin.managementLocale.158": [
    "I independently inspected this scan-clean media.",
    "Maine scan-clean media independently inspect kiya hai.",
    "मी स्कॅनमध्ये सुरक्षित ठरलेली माध्यम सामग्री स्वतंत्रपणे तपासली आहे."
  ],
  "admin.managementLocale.159": [
    "I independently reviewed the owner-authority and case evidence, not only the risk score.",
    "Maine sirf risk score nahi, owner authority aur case evidence independently review kiya hai.",
    "मी केवळ जोखीम गुण नव्हे तर मालकाचे अधिकार आणि प्रकरणाचे पुरावे स्वतंत्रपणे तपासले आहेत."
  ],
  "admin.managementLocale.160": [
    "Use the approved payer role",
    "Approved fee payer role use karein",
    "मंजूर शुल्क देणाऱ्याची भूमिका वापरा"
  ],
  "admin.managementLocale.161": [
    "Existing package code",
    "Existing package code",
    "विद्यमान पॅकेज कोड"
  ],
  "admin.managementLocale.162": [
    "Leave blank to preserve the existing email",
    "Existing email rakhne ke liye khaali chhodein",
    "विद्यमान ईमेल ठेवण्यासाठी रिकामे सोडा"
  ],
  "admin.managementLocale.163": [
    "Record only a key actually received. Do not enter access codes.",
    "Sirf mili hui asli chaabi record karein. Access codes na likhein.",
    "प्रत्यक्ष मिळालेली चावीच नोंदवा. प्रवेश कोड लिहू नका."
  ],
  "admin.managementLocale.164": [
    "Record actual meter readings; use an empty object only if not applicable.",
    "Asli meter readings record karein; lagu na ho tabhi empty object use karein.",
    "प्रत्यक्ष मीटर नोंदी नोंदवा; लागू नसल्यासच रिकामा ऑब्जेक्ट वापरा."
  ],
  "admin.managementLocale.165": [
    "Record actual items handed over. This does not sign or close the handover.",
    "Asli handover items record karein. Isse handover sign ya close nahi hota.",
    "प्रत्यक्ष हस्तांतरित वस्तू नोंदवा. यामुळे हस्तांतरणावर सही किंवा समाप्ती होत नाही."
  ],
  "admin.managementLocale.166": [
    "Separate six-digit PIN codes with commas",
    "Chhe digit PIN codes comma se alag karein",
    "सहा अंकी पिन कोड स्वल्पविरामाने वेगळे करा"
  ],
  "admin.managementLocale.167": [
    "Array of objects with code and title",
    "Code aur title wale objects ki array",
    "कोड व शीर्षक असलेल्या ऑब्जेक्टची अॅरे"
  ],
  "admin.managementLocale.168": [
    "This records an escalation audit note; an SLA or priority change is not confirmed.",
    "Yeh escalation audit note record karta hai; SLA ya priority change confirm nahi hai.",
    "यामुळे तक्रार वरिष्ठांकडे पाठवल्याची लेखापरीक्षण नोंद होते; SLA किंवा प्राधान्य बदल निश्चित होत नाही."
  ],
  "admin.managementLocale.169": [
    "Leave blank to keep the existing email",
    "Existing email rakhne ke liye khaali chhodein",
    "विद्यमान ईमेल ठेवण्यासाठी रिकामे सोडा"
  ],
  "admin.managementLocale.170": [
    "Edit point of interest",
    "Point of interest edit karein",
    "महत्त्वाचे ठिकाण संपादित करा"
  ],
  "admin.managementLocale.171": [
    "Add point of interest",
    "Point of interest jodein",
    "महत्त्वाचे ठिकाण जोडा"
  ],
  "admin.managementLocale.172": [
    "Edit package",
    "Package edit karein",
    "पॅकेज संपादित करा"
  ],
  "admin.managementLocale.173": [
    "Create package",
    "Package banayein",
    "पॅकेज तयार करा"
  ],
  "admin.managementLocale.174": [
    "Add package",
    "Package jodein",
    "पॅकेज जोडा"
  ],
  "admin.managementLocale.175": [
    "Edit society configuration",
    "Society configuration edit karein",
    "सोसायटी संरचना संपादित करा"
  ],
  "admin.managementLocale.176": [
    "Add society configuration",
    "Society configuration jodein",
    "सोसायटी संरचना जोडा"
  ],
  "admin.managementLocale.177": [
    "My assigned tasks",
    "Mujhe assigned tasks",
    "मला सोपवलेली कामे"
  ],
  "admin.managementLocale.178": [
    "Identity verification",
    "Identity verification",
    "ओळख पडताळणी"
  ],
  "admin.managementLocale.179": [
    "Deals",
    "Deals",
    "व्यवहार"
  ],
  "admin.managementLocale.180": [
    "Home loans",
    "Home loans",
    "गृहकर्जे"
  ],
  "admin.managementLocale.181": [
    "Offers",
    "Offers",
    "ऑफर"
  ],
  "admin.managementLocale.182": [
    "Visit management",
    "Visit management",
    "भेट व्यवस्थापन"
  ],
  "admin.managementLocale.183": [
    "Legal cases",
    "Legal cases",
    "कायदेशीर प्रकरणे"
  ],
  "admin.managementLocale.184": [
    "Rental operations",
    "Rental operations",
    "भाडेकरार व्यवस्थापन"
  ],
  "admin.managementLocale.185": [
    "Invoices",
    "Invoices",
    "चलने"
  ],
  "admin.managementLocale.186": [
    "Property management",
    "Property management",
    "मालमत्ता व्यवस्थापन"
  ],
  "admin.managementLocale.187": [
    "Specialist service requests",
    "Specialist service requests",
    "विशेषज्ञ सेवा विनंत्या"
  ],
  "admin.managementLocale.188": [
    "Review specialist enquiries without treating them as service orders.",
    "Specialist enquiries review karein, inhe service orders na samjhein.",
    "विशेषज्ञ चौकश्या पाहा; त्यांना सेवा आदेश समजू नका."
  ],
  "admin.managementLocale.189": [
    "Review customer support, grievances and service deadlines.",
    "Customer support, grievances aur service deadlines review karein.",
    "ग्राहक सहाय्य, तक्रारी आणि सेवा मुदती पाहा."
  ],
  "admin.managementLocale.190": [
    "The actual specialist-order lifecycle is awaiting a dedicated backend queue. These records are customer support enquiries only.",
    "Actual specialist-order lifecycle ke liye dedicated backend queue pending hai. Yeh sirf customer support enquiries hain.",
    "विशेषज्ञ सेवा आदेशांसाठी स्वतंत्र बॅकएंड रांग प्रलंबित आहे. या फक्त ग्राहक सहाय्य चौकश्या आहेत."
  ],
  "admin.managementLocale.191": [
    "Returned support cases",
    "Mile support cases",
    "प्राप्त सहाय्य प्रकरणे"
  ],
  "admin.managementLocale.192": [
    "Active cases",
    "Chalu cases",
    "सक्रिय प्रकरणे"
  ],
  "admin.managementLocale.193": [
    "Past service deadline",
    "Service deadline nikal gayi",
    "सेवा मुदत उलटली"
  ],
  "admin.managementLocale.194": [
    "Filter returned support cases",
    "Mile support cases filter karein",
    "प्राप्त सहाय्य प्रकरणे गाळा"
  ],
  "admin.managementLocale.195": [
    "Search cases",
    "Cases khojein",
    "प्रकरणे शोधा"
  ],
  "admin.managementLocale.196": [
    "Search subject or case reference",
    "Subject ya case reference khojein",
    "विषय किंवा प्रकरण संदर्भ शोधा"
  ],
  "admin.managementLocale.197": [
    "All categories",
    "Sabhi categories",
    "सर्व प्रकार"
  ],
  "admin.managementLocale.198": [
    "All assignments",
    "Sabhi assignments",
    "सर्व कामवाटप"
  ],
  "admin.managementLocale.199": [
    "Earliest deadline",
    "Sabse pehli deadline",
    "सर्वात जवळची मुदत"
  ],
  "admin.managementLocale.200": [
    "Latest deadline",
    "Sabse aakhri deadline",
    "सर्वात उशिराची मुदत"
  ],
  "admin.managementLocale.201": [
    "Cases",
    "Cases",
    "प्रकरणे"
  ],
  "admin.managementLocale.202": [
    "Filters and pages apply to the returned queue of up to 100 cases.",
    "Filters aur pages sirf mile huye 100 tak cases par lagu hain.",
    "गाळणी व पृष्ठे प्राप्त झालेल्या कमाल १०० प्रकरणांपुरती लागू आहेत."
  ],
  "admin.managementLocale.203": [
    "Service deadline (IST)",
    "Service deadline (IST)",
    "सेवा मुदत (IST)"
  ],
  "admin.managementLocale.204": [
    "No matching support cases.",
    "Matching support cases nahi mile.",
    "जुळणारी सहाय्य प्रकरणे सापडली नाहीत."
  ],
  "admin.managementLocale.205": [
    "Case details",
    "Case details",
    "प्रकरणाचा तपशील"
  ],
  "admin.managementLocale.206": [
    "Assigned staff reference",
    "Assigned staff reference",
    "नियुक्त कर्मचारी संदर्भ"
  ],
  "admin.managementLocale.207": [
    "Linked deal reference",
    "Judi hui deal ka reference",
    "जोडलेल्या व्यवहाराचा संदर्भ"
  ],
  "admin.managementLocale.208": [
    "This active case is past its recorded service deadline.",
    "Is active case ki recorded service deadline nikal gayi hai.",
    "या सक्रिय प्रकरणाची नोंदवलेली सेवा मुदत उलटली आहे."
  ],
  "admin.managementLocale.209": [
    "The staff queue returns summary metadata only; full conversation and resolution history require a case-detail API.",
    "Staff queue sirf summary data deti hai; poori baatcheet aur resolution history ke liye case-detail API chahiye.",
    "कर्मचारी रांग फक्त सारांश माहिती देते; संपूर्ण संवाद आणि निराकरण इतिहासासाठी प्रकरण तपशील API आवश्यक आहे."
  ],
  "admin.managementLocale.210": [
    "Selected case is no longer in the returned queue. Refresh before retrying.",
    "Selected case returned queue mein nahi hai. Retry se pehle refresh karein.",
    "निवडलेले प्रकरण प्राप्त रांगेत नाही. पुन्हा प्रयत्न करण्यापूर्वी अद्ययावत करा."
  ],
  "admin.managementLocale.213": [
    "Assigned",
    "Assigned",
    "सोपवलेले"
  ],
  "admin.managementLocale.215": [
    "Yes",
    "Haan",
    "होय"
  ],
  "admin.managementLocale.216": [
    "No",
    "Nahi",
    "नाही"
  ],
  "admin.managementLocale.218": [
    "Search all accounts",
    "Sabhi accounts khojein",
    "सर्व खाती शोधा"
  ],
  "status.supportPostPossessionGrievance": [
    "Post-possession grievance",
    "Possession ke baad grievance",
    "ताब्यानंतरची तक्रार"
  ],
  "status.supportGeneral": [
    "General",
    "General",
    "सामान्य"
  ],
  "status.supportPrivacyRights": [
    "Privacy rights",
    "Privacy rights",
    "गोपनीयता अधिकार"
  ],
  "status.supportDocumentDispute": [
    "Document dispute",
    "Document dispute",
    "कागदपत्र विवाद"
  ],
  "status.supportPaymentDispute": [
    "Payment dispute",
    "Payment dispute",
    "देयक विवाद"
  ],
  "status.supportResolved": [
    "Resolved",
    "Suljha diya",
    "निराकरण झाले"
  ],
  "admin.crmLocale.1": [
    "Review incoming enquiries, assignments and service deadlines.",
    "Incoming enquiries, assignment aur deadlines review karein.",
    "येणाऱ्या चौकशा, नियुक्त्या आणि सेवा मुदती तपासा."
  ],
  "admin.crmLocale.2": [
    "Returned leads",
    "Mile leads",
    "प्राप्त ग्राहक चौकशा"
  ],
  "admin.crmLocale.3": [
    "Search by status, lead or listing reference",
    "Status, lead ya listing reference se khojein",
    "स्थिती, चौकशी किंवा मालमत्ता संदर्भ शोधा"
  ],
  "admin.crmLocale.5": [
    "All leads",
    "Sabhi leads",
    "सर्व चौकशा"
  ],
  "admin.crmLocale.6": [
    "Listing",
    "Listing",
    "मालमत्ता नोंद"
  ],
  "admin.crmLocale.7": [
    "SLA due (IST)",
    "SLA deadline (IST)",
    "सेवा मुदत (IST)"
  ],
  "admin.crmLocale.8": [
    "Review",
    "Review",
    "तपासा"
  ],
  "admin.crmLocale.9": [
    "Lead details",
    "Lead details",
    "चौकशीचा तपशील"
  ],
  "admin.crmLocale.11": [
    "Service deadline",
    "Service deadline",
    "सेवा मुदत"
  ],
  "admin.crmLocale.12": [
    "Assign relationship manager",
    "Relationship manager assign karein",
    "संबंध व्यवस्थापक नियुक्त करा"
  ],
  "admin.crmLocale.13": [
    "Load eligible managers",
    "Eligible managers load karein",
    "पात्र व्यवस्थापक दाखवा"
  ],
  "admin.crmLocale.14": [
    "Loading eligible managers.",
    "Eligible managers load ho rahe hain.",
    "पात्र व्यवस्थापक लोड होत आहेत."
  ],
  "admin.crmLocale.16": [
    "Confirm assignment",
    "Assignment confirm karein",
    "नियुक्ती निश्चित करा"
  ],
  "admin.crmLocale.17": [
    "Communication and activity history",
    "Communication aur activity history",
    "संवाद आणि कृती इतिहास"
  ],
  "admin.crmLocale.18": [
    "Refresh activities",
    "Activities refresh karein",
    "कृती पुन्हा लोड करा"
  ],
  "admin.crmLocale.19": [
    "Loading activity history.",
    "Activity history load ho rahi hai.",
    "कृती इतिहास लोड होत आहे."
  ],
  "admin.crmLocale.20": [
    "No activity recorded.",
    "Koi activity record nahi hai.",
    "कोणतीही कृती नोंदलेली नाही."
  ],
  "admin.crmLocale.21": [
    "Search queue",
    "Queue khojein",
    "रांग शोधा"
  ],
  "admin.crmLocale.22": [
    "No leads match these filters.",
    "In filters se koi lead nahi mili.",
    "या गाळण्यांशी कोणतीही चौकशी जुळत नाही."
  ],
  "admin.crmLocale.23": [
    "No leads currently returned.",
    "Abhi koi lead nahi mili.",
    "सध्या चौकशी उपलब्ध नाही."
  ],
  "admin.crmLocale.24": [
    "Review lead",
    "Lead review karein",
    "चौकशी तपासा"
  ],
  "admin.crmLocale.25": [
    "Assigned to you",
    "Aapko assign kiya",
    "तुम्हाला नियुक्त केले"
  ],
  "admin.crmLocale.26": [
    "Assignment confirmed by server.",
    "Server ne assignment confirm kiya.",
    "सर्व्हरने नियुक्ती निश्चित केली."
  ],
  "admin.crmLocale.27": [
    "Assignment outcome uncertain. Refresh before retrying.",
    "Assignment ka result clear nahi. Retry se pehle refresh karein.",
    "नियुक्तीचा परिणाम अनिश्चित आहे. पुन्हा प्रयत्न करण्यापूर्वी रिफ्रेश करा."
  ],
  "admin.crmLocale.28": [
    "Assignment could not be confirmed. Refresh current lead.",
    "Assignment confirm nahi hui. Lead refresh karein.",
    "नियुक्ती निश्चित झाली नाही. सध्याची चौकशी रिफ्रेश करा."
  ],
  "admin.crmLocale.29": [
    "You do not have access to this queue.",
    "Aapko is queue ka access nahi hai.",
    "तुम्हाला या रांगेचा प्रवेश नाही."
  ],
  "admin.crmLocale.30": [
    "Could not load the lead queue. Try again.",
    "Lead queue load nahi hui. Dobara try karein.",
    "चौकशी रांग लोड झाली नाही. पुन्हा प्रयत्न करा."
  ],
  "admin.crmLocale.31": [
    "Filters and pages apply to the returned queue of up to 50 leads.",
    "Filters aur pages sirf mile huye 50 leads tak lagu hain.",
    "गाळणी व पृष्ठे प्राप्त झालेल्या कमाल ५० चौकशांपुरती लागू आहेत."
  ],
  "admin.crmLocale.32": [
    "NOTE",
    "Activity note",
    "कृती नोंद"
  ],
  "status.crmVisitPlanned": [
    "Visit planned",
    "Visit plan ki",
    "भेट नियोजित"
  ],
  "status.crmOfferRaised": [
    "Offer raised",
    "Offer submit hui",
    "ऑफर सादर"
  ],
  "status.crmLost": [
    "Lost",
    "Lead band hui",
    "चौकशी बंद"
  ],
  "customer.acquisition.1": [
    "My assisted listings",
    "Meri assisted listings",
    "माझ्या सहाय्यित मालमत्ता"
  ],
  "customer.acquisition.2": [
    "My home sourcing requests",
    "Meri home sourcing requests",
    "माझ्या घर शोध विनंत्या"
  ],
  "customer.acquisition.3": [
    "Find My Home",
    "Mera ghar khojein",
    "माझ्यासाठी घर शोधा"
  ],
  "customer.acquisition.4": [
    "Track recorded owner assistance and appointments.",
    "Recorded owner assistance aur appointments track karein.",
    "नोंदवलेले मालक सहाय्य व भेटी तपासा."
  ],
  "customer.acquisition.5": [
    "Ask JioGhar to source homes, separately from your saved preferences.",
    "Saved preferences se alag JioGhar ko ghar khojne ka request dein.",
    "जतन केलेल्या पसंतींपेक्षा वेगळी घर शोध विनंती द्या."
  ],
  "customer.acquisition.6": [
    "Request home sourcing",
    "Ghar khojne ka request dein",
    "घर शोधण्याची विनंती करा"
  ],
  "customer.acquisition.7": [
    "This sends a request to JioGhar staff; it does not reserve a property or create an offer.",
    "Yeh JioGhar team ko request bhejta hai; property reserve ya offer create nahi hota.",
    "ही विनंती जिओघर कर्मचाऱ्यांना जाते; मालमत्ता आरक्षित होत नाही किंवा ऑफर तयार होत नाही."
  ],
  "customer.acquisition.8": [
    "Maximum monthly rent (₹)",
    "Maximum monthly rent (₹)",
    "कमाल मासिक भाडे (₹)"
  ],
  "customer.acquisition.9": [
    "Maximum purchase budget (₹)",
    "Maximum kharid budget (₹)",
    "खरेदीचे कमाल बजेट (₹)"
  ],
  "customer.acquisition.11": [
    "Immediate",
    "Turant",
    "त्वरित"
  ],
  "customer.acquisition.12": [
    "Within30Days",
    "30 din ke andar",
    "३० दिवसांत"
  ],
  "customer.acquisition.13": [
    "Within90Days",
    "90 din ke andar",
    "९० दिवसांत"
  ],
  "customer.acquisition.14": [
    "Flexible",
    "Time flexible hai",
    "लवचिक वेळ"
  ],
  "customer.acquisition.15": [
    "I consent to JioGhar using these requirements to find homes and contact me in the app.",
    "Main in requirements ke hisaab se ghar khojne aur app mein contact karne ki consent deta/deti hoon.",
    "घर शोधण्यासाठी या गरजा वापरण्यास व ॲपमध्ये संपर्क करण्यास माझी संमती आहे."
  ],
  "customer.acquisition.16": [
    "A matching active request already exists. Review your requests below.",
    "Aisi active request pehle se hai. Neeche apni requests dekhein.",
    "अशी सक्रिय विनंती आधीच आहे. खालील विनंत्या तपासा."
  ],
  "customer.acquisition.17": [
    "Home sourcing requires a buyer or tenant account.",
    "Home sourcing ke liye buyer ya tenant account chahiye.",
    "घर शोधण्यासाठी खरेदीदार किंवा भाडेकरू खाते आवश्यक आहे."
  ],
  "customer.acquisition.18": [
    "Recorded requests",
    "Darj requests",
    "नोंदवलेल्या विनंत्या"
  ],
  "customer.acquisition.19": [
    "Recorded appointment (IST)",
    "Darj appointment (IST)",
    "नोंदवलेली भेट (IST)"
  ],
  "customer.acquisition.20": [
    "Recorded follow-up (IST)",
    "Darj follow-up (IST)",
    "नोंदवलेला पाठपुरावा (IST)"
  ],
  "customer.acquisition.21": [
    "View linked property",
    "Linked property dekhein",
    "जोडलेली मालमत्ता पहा"
  ],
  "customer.acquisition.22": [
    "No recorded requests.",
    "Koi request record nahi hai.",
    "कोणतीही विनंती नोंदवलेली नाही."
  ],
  "customer.acquisition.23": [
    "New assisted intake and owner cancellation require a verified contact and customer-authorized server workflow. Contact support for assistance with an existing request.",
    "Nayi assisted request aur owner cancellation ke liye verified contact aur server workflow chahiye. Existing request ke liye support se baat karein.",
    "नवीन सहाय्य विनंती व रद्द करण्यासाठी सत्यापित संपर्क व अधिकृत प्रक्रिया आवश्यक आहे. विद्यमान विनंतीसाठी सहाय्याशी संपर्क साधा."
  ],
  "customer.acquisition.24": [
    "Staff-linked property references",
    "Staff ki linked properties",
    "कर्मचाऱ्यांनी जोडलेले मालमत्ता संदर्भ"
  ],
  "customer.acquisition.25": [
    "Availability is checked on the property page.",
    "Property page par availability check hogi.",
    "मालमत्ता पृष्ठावर उपलब्धता तपासली जाते."
  ],
  "customer.acquisition.26": [
    "Withdraw request",
    "Request wapas lein",
    "विनंती मागे घ्या"
  ],
  "customer.acquisition.27": [
    "Withdraw this sourcing request? Your saved preferences and other activity remain unchanged.",
    "Yeh sourcing request wapas lein? Saved preferences aur baaki activity nahi badlenge.",
    "ही घर शोध विनंती मागे घ्यायची? जतन केलेल्या पसंती व इतर कृती बदलणार नाहीत."
  ],
  "customer.acquisition.28": [
    "Reason (optional)",
    "Wajah (optional)",
    "कारण (ऐच्छिक)"
  ],
  "customer.acquisition.29": [
    "Confirm withdrawal",
    "Withdrawal confirm karein",
    "मागे घेण्याची पुष्टी करा"
  ],
  "customer.acquisition.30": [
    "The outcome is unconfirmed. Refresh your records before attempting another request.",
    "Result confirm nahi hai. Nayi request se pehle records refresh karein.",
    "निकाल निश्चित नाही. पुन्हा विनंती करण्यापूर्वी नोंदी रिफ्रेश करा."
  ],
  "customer.acquisition.31": [
    "Could not load your requests. Refresh to retry.",
    "Requests load nahi hui. Refresh karein.",
    "विनंत्या लोड झाल्या नाहीत. पुन्हा रिफ्रेश करा."
  ],
  "customer.acquisition.32": [
    "Withdrawal confirmed by server.",
    "Server ne withdrawal confirm kiya.",
    "सर्व्हरने विनंती मागे घेतल्याची पुष्टी केली."
  ],
  "customer.acquisition.33": [
    "Sourcing request recorded and confirmed.",
    "Sourcing request record aur confirm hui.",
    "घर शोध विनंती नोंदवून पुष्टी केली."
  ],
  "customer.acquisition.34": [
    "Request was not accepted. Review your details and retry.",
    "Request accept nahi hui. Details check karke retry karein.",
    "विनंती स्वीकारली नाही. तपशील तपासून पुन्हा प्रयत्न करा."
  ],
  "customer.acquisition.35": [
    "Track your assisted onboarding requests and recorded appointments. New verified intake requires support assistance.",
    "Apni assisted onboarding requests aur appointments track karein. Nayi verified request ke liye support chahiye.",
    "सहाय्यित नोंदणी विनंत्या व नोंदलेल्या भेटी तपासा. नवीन सत्यापित विनंतीसाठी सहाय्य आवश्यक आहे."
  ]
,
"profile.edit": [
    "Edit saved profile",
    "Saved profile edit karein",
    "जतन केलेले प्रोफाइल संपादित करा"
  ],
  "profile.checking": [
    "Checking server records…",
    "Server records check ho rahe hain…",
    "सर्व्हरवरील नोंदी तपासत आहोत…"
  ],
  "profile.intent": [
    "I want to",
    "Mujhe chahiye",
    "मला हवे आहे"
  ],
  "profile.localities": [
    "Preferred localities (one per line)",
    "Pasand ki localities (har line par ek)",
    "पसंतीचे परिसर (प्रत्येक ओळीत एक)"
  ],
  "profile.minBudget": [
    "Minimum budget (₹, optional)",
    "Minimum budget (₹, optional)",
    "किमान बजेट (₹, ऐच्छिक)"
  ],
  "profile.maxBudget": [
    "Maximum budget (₹, optional)",
    "Maximum budget (₹, optional)",
    "कमाल बजेट (₹, ऐच्छिक)"
  ],
  "profile.minArea": [
    "Minimum area (sq ft, optional)",
    "Minimum area (sq ft, optional)",
    "किमान क्षेत्रफळ (चौ. फूट, ऐच्छिक)"
  ],
  "profile.criteriaCount": [
    "{count} lifestyle preferences in this profile",
    "Is profile mein {count} lifestyle preferences",
    "या प्रोफाइलमध्ये {count} जीवनशैलीच्या पसंती"
  ],
  "profile.replaceCriteria": [
    "Use current lifestyle selections instead",
    "Current lifestyle selections use karein",
    "सध्याच्या जीवनशैलीच्या निवडी वापरा"
  ],
  "profile.keepCriteria": [
    "Keep original lifestyle preferences",
    "Original lifestyle preferences rakhein",
    "मूळ जीवनशैलीच्या पसंती ठेवा"
  ],
  "profile.alerts": [
    "Match alert preference",
    "Match alert preference",
    "जुळणाऱ्या घरांच्या सूचनांची पसंती"
  ],
  "profile.alertConsent": [
    "I agree to receive daily in-app match alerts",
    "Main daily in-app match alerts ke liye agree karta/karti hoon",
    "दररोज अ‍ॅपमधील जुळणाऱ्या घरांच्या सूचना मिळण्यास माझी संमती आहे"
  ],
  "profile.alertNotice": [
    "This saves your preference; alert delivery depends on the notification service.",
    "Yeh preference save hoti hai; alerts notification service par depend hain.",
    "ही पसंती जतन होते; सूचना मिळणे सूचना सेवेवर अवलंबून आहे."
  ],
  "profile.saveChanges": [
    "Save changes",
    "Changes save karein",
    "बदल जतन करा"
  ],
  "profile.remove": [
    "Remove profile",
    "Profile hatayein",
    "प्रोफाइल काढा"
  ],
  "profile.removeConfirm": [
    "Remove “{name}” and its saved preferences? This cannot be undone.",
    "“{name}” aur saved preferences hatayein? Undo nahi hoga.",
    "“{name}” आणि जतन केलेल्या पसंती काढायच्या? हे पूर्ववत करता येणार नाही."
  ],
  "profile.removePermanently": [
    "Confirm removal",
    "Hatana confirm karein",
    "काढण्याची पुष्टी करा"
  ],
  "profile.close": [
    "Close editor",
    "Editor band karein",
    "संपादन बंद करा"
  ],
  "profile.unavailable": [
    "Could not verify this profile. Close and refresh before trying again.",
    "Profile verify nahi hui. Editor close karke refresh karein.",
    "हे प्रोफाइल तपासता आले नाही. पुन्हा प्रयत्न करण्यापूर्वी बंद करून रिफ्रेश करा."
  ],
  "profile.invalid": [
    "Review the name, locality, budget, area, criteria and alert consent. Unsupported criteria must be replaced explicitly.",
    "Name, locality, budget, area, criteria aur alert consent check karein. Unsupported criteria ko explicitly replace karein.",
    "नाव, परिसर, बजेट, क्षेत्रफळ, निकष व सूचनांची संमती तपासा. असमर्थित निकष स्पष्टपणे बदला."
  ],
  "profile.conflict": [
    "This profile changed on another device. Close and refresh before editing again.",
    "Profile doosre device par change hui. Close karke refresh karein.",
    "प्रोफाइल दुसऱ्या उपकरणावर बदलले आहे. पुन्हा संपादन करण्यापूर्वी बंद करून रिफ्रेश करा."
  ],
  "profile.unconfirmed": [
    "Change could not be confirmed. Close and review the server records before retrying.",
    "Change confirm nahi hua. Close karke server records check karein.",
    "बदलाची पुष्टी झाली नाही. पुन्हा प्रयत्न करण्यापूर्वी बंद करून सर्व्हरवरील नोंदी तपासा."
  ],
  "profile.confirmed": [
    "Profile change confirmed by server.",
    "Server ne profile change confirm kiya.",
    "सर्व्हरने प्रोफाइल बदलाची पुष्टी केली."
  ],
  "req.intro": [
    "Location, budget, lifestyle. Find homes that match your needs.",
    "Location, budget, lifestyle. Apni zaroorat ke hisaab se ghar dhoondhein.",
    "परिसर, बजेट, जीवनशैली. आपल्या गरजांना जुळणारी घरे शोधा."
  ],
  "req.basicIntro": [
    "Choose your locality, budget and bedrooms.",
    "Apni locality, budget aur bedrooms chunein.",
    "आपला परिसर, बजेट आणि शयनकक्ष निवडा."
  ],
  "req.maxRent": [
    "Maximum monthly rent (₹)",
    "Maximum monthly rent (₹)",
    "कमाल मासिक भाडे (₹)"
  ],
  "req.maxBuy": [
    "Maximum purchase budget (₹)",
    "Maximum purchase budget (₹)",
    "खरेदीचे कमाल बजेट (₹)"
  ],
  "req.recorded": [
    "Requirement recorded. Reference: {reference}",
    "Requirement record hui. Reference: {reference}",
    "गरज नोंदवली आहे. संदर्भ: {reference}"
  ],
  "req.next": [
    "Use lifestyle preferences below to find matches.",
    "Matches ke liye neeche lifestyle preferences use karein.",
    "जुळणारी घरे शोधण्यासाठी खालील जीवनशैलीच्या पसंती वापरा."
  ],
  "req.signIn": [
    "Sign in to save requirements",
    "Requirements save karne ke liye sign in karein",
    "गरजा जतन करण्यासाठी साइन इन करा"
  ],
  "req.choosePrefs": [
    "Choose what matters to you. Extra preferences are used for matching, not saved by the basic requirement button.",
    "Apni zaroorat chunein. Extra preferences matching ke liye hain, basic requirement button unhe save nahi karta.",
    "आपल्याला महत्त्वाच्या गोष्टी निवडा. अतिरिक्त पसंती जुळणीसाठी आहेत; मूलभूत गरज बटणाने त्या जतन होत नाहीत."
  ],
  "req.anyFurnishing": [
    "Any furnishing",
    "Koi bhi furnishing",
    "कोणतीही फर्निशिंग"
  ],
  "req.usingProfile": [
    "Using saved profile: {name}",
    "Saved profile use ho rahi hai: {name}",
    "जतन केलेले प्रोफाइल वापरत आहोत: {name}"
  ],
  "req.matchScore": [
    "{score}% match",
    "{score}% match",
    "{score}% जुळणी"
  ],
  "req.requiredMatch": [
    "Matches required criteria",
    "Zaroori criteria match hote hain",
    "आवश्यक निकष जुळतात"
  ],
  "req.noMatches": [
    "No homes matched the selected criteria. Change your preferences and try again.",
    "Chune gaye criteria par ghar nahi mile. Preferences badalkar try karein.",
    "निवडलेल्या निकषांना घरे जुळली नाहीत. पसंती बदलून पुन्हा प्रयत्न करा."
  ],
  "req.saveIntro": [
    "Save your current preferences to your account. This does not request JioGhar sourcing or enable alerts.",
    "Current preferences account mein save karein. Isse sourcing request ya alerts enable nahi hote.",
    "सध्याच्या पसंती खात्यात जतन करा. यामुळे घर शोधण्याची विनंती किंवा सूचना सुरू होत नाहीत."
  ],
  "req.savedConfirmed": [
    "Saved and confirmed: {name}",
    "Save aur confirm hua: {name}",
    "जतन आणि पुष्टी झाली: {name}"
  ],
  "req.loadingProfiles": [
    "Loading profiles…",
    "Profiles load ho rahi hain…",
    "प्रोफाइल लोड होत आहेत…"
  ],
  "req.maximumBudget": [
    "Maximum budget: {amount}",
    "Maximum budget: {amount}",
    "कमाल बजेट: {amount}"
  ],
  "req.saveConsent": [
    "I agree to save these preferences to my account.",
    "Main in preferences ko account mein save karne ke liye agree karta/karti hoon.",
    "या पसंती माझ्या खात्यात जतन करण्यास माझी संमती आहे."
  ],
  "req.loadingHistory": [
    "Loading saved requirements…",
    "Saved requirements load ho rahi hain…",
    "जतन केलेल्या गरजा लोड होत आहेत…"
  ],
  "req.reference": [
    "Reference: {id}",
    "Reference: {id}",
    "संदर्भ: {id}"
  ],
  "req.profileUnavailable": [
    "Saved lifestyle profiles are unavailable.",
    "Saved lifestyle profiles available nahi hain.",
    "जतन केलेले जीवनशैली प्रोफाइल उपलब्ध नाहीत."
  ],
  "req.historyUnavailable": [
    "Could not load saved requirements.",
    "Saved requirements load nahi hui.",
    "जतन केलेल्या गरजा लोड करता आल्या नाहीत."
  ],
  "req.reviewRecords": [
    "Review the server records before attempting to save again.",
    "Dobara save karne se pehle server records check karein.",
    "पुन्हा जतन करण्यापूर्वी सर्व्हरवरील नोंदी तपासा."
  ],
  "req.savedProfile": [
    "Saved profile",
    "Saved profile",
    "जतन केलेले प्रोफाइल"
  ],
  "req.maxRentPlain": [
    "Maximum monthly rent",
    "Maximum monthly rent",
    "कमाल मासिक भाडे"
  ],
  "req.maxBuyPlain": [
    "Maximum purchase budget",
    "Maximum purchase budget",
    "खरेदीचे कमाल बजेट"
  ],
  "req.feature.pet": [
    "Pet friendly",
    "Pets allowed",
    "पाळीव प्राण्यांना परवानगी"
  ],
  "req.feature.smoke": [
    "Smoke-free home",
    "Smoke-free ghar",
    "धूम्रपानमुक्त घर"
  ],
  "req.feature.lift": [
    "Lift access",
    "Lift access",
    "लिफ्टची सोय"
  ],
  "req.feature.parking": [
    "Car parking",
    "Car parking",
    "कार पार्किंग"
  ],
  "req.feature.ev": [
    "EV charging",
    "EV charging",
    "विद्युत वाहन चार्जिंग"
  ],
  "req.feature.step": [
    "Step-free entry",
    "Bina seedhi entry",
    "पायरीविना प्रवेश"
  ],
  "req.feature.ramp": [
    "Ramp",
    "Ramp",
    "उतार मार्ग"
  ],
  "req.feature.power": [
    "Power backup",
    "Power backup",
    "वीज बॅकअप"
  ],
  "req.choice.bath": [
    "Bathrooms (at least)",
    "Bathrooms (minimum)",
    "स्नानगृहे (किमान)"
  ],
  "req.choice.balcony": [
    "Balconies (at least)",
    "Balconies (minimum)",
    "बाल्कनी (किमान)"
  ],
  "req.choice.floor": [
    "Floor preference",
    "Floor preference",
    "मजल्याची पसंती"
  ],
  "req.choice.arrangement": [
    "Rental arrangement",
    "Rental arrangement",
    "भाडेकराराची व्यवस्था"
  ],
  "req.choice.lease": [
    "Listed minimum lease",
    "Listed minimum lease",
    "नोंदवलेला किमान भाडे कालावधी"
  ],
  "req.choice.lock": [
    "Maximum lock-in",
    "Maximum lock-in",
    "कमाल बंधनकारक कालावधी"
  ],
  "req.option.low": [
    "Low (0-3)",
    "Neeche (0-3)",
    "खालचे (०-३)"
  ],
  "req.option.middle": [
    "Middle (4-10)",
    "Beech (4-10)",
    "मधले (४-१०)"
  ],
  "req.option.high": [
    "High (11+)",
    "Upar (11+)",
    "वरचे (११+)"
  ],
  "req.option.entire": [
    "Entire home",
    "Poora ghar",
    "संपूर्ण घर"
  ],
  "req.option.private": [
    "Private room",
    "Private room",
    "खाजगी खोली"
  ],
  "req.option.shared": [
    "Shared accommodation",
    "Shared accommodation",
    "सामायिक निवास"
  ],
  "req.option.sixPlus": [
    "6+ months",
    "6+ mahine",
    "६+ महिने"
  ],
  "req.option.twelvePlus": [
    "12+ months",
    "12+ mahine",
    "१२+ महिने"
  ],
  "req.option.noLock": [
    "No lock-in",
    "Lock-in nahi",
    "बंधनकारक कालावधी नाही"
  ],
  "req.option.three": [
    "3 months",
    "3 mahine",
    "३ महिने"
  ],
  "req.option.six": [
    "6 months",
    "6 mahine",
    "६ महिने"
  ],
  "req.option.twelve": [
    "12 months",
    "12 mahine",
    "१२ महिने"
  ],
  "req.error.basicUncertain": [
    "Save could not be confirmed. Check your saved requirements before submitting again.",
    "Save confirm nahi hua. Dobara submit karne se pehle requirements check karein.",
    "जतनाची पुष्टी झाली नाही. पुन्हा सबमिट करण्यापूर्वी जतन केलेल्या गरजा तपासा."
  ],
  "req.error.basicChecking": [
    "Save acknowledged; confirming against your saved requirements. Refresh if needed.",
    "Save acknowledge hua; records verify ho rahe hain. Zaroorat pade toh refresh karein.",
    "जतनाची पावती मिळाली; जतन केलेल्या गरजा तपासत आहोत. आवश्यक असल्यास रिफ्रेश करा."
  ],
  "req.error.basicRejected": [
    "Requirement was rejected. Check your inputs and session.",
    "Requirement reject hui. Inputs aur session check karein.",
    "गरज नाकारली गेली. भरलेली माहिती आणि सत्र तपासा."
  ],
  "req.error.profileCheck": [
    "Save acknowledged. Checking your server records.",
    "Save acknowledge hua. Server records check ho rahe hain.",
    "जतनाची पावती मिळाली. सर्व्हरवरील नोंदी तपासत आहोत."
  ],
  "req.error.profileUncertain": [
    "Save could not be confirmed. Review your server records before attempting another save.",
    "Save confirm nahi hua. Dobara save karne se pehle server records check karein.",
    "जतनाची पुष्टी झाली नाही. पुन्हा जतन करण्यापूर्वी सर्व्हरवरील नोंदी तपासा."
  ],
  "req.error.profileRejected": [
    "Profile save was rejected. Check your inputs and session.",
    "Profile save reject hua. Inputs aur session check karein.",
    "प्रोफाइल जतन नाकारले गेले. भरलेली माहिती आणि सत्र तपासा."
  ],
  "req.error.matchUnavailable": [
    "Smart matching is temporarily unavailable. Your preferences are retained; try again.",
    "Smart matching abhi available nahi. Preferences retained hain; dobara try karein.",
    "स्मार्ट जुळणी तात्पुरती उपलब्ध नाही. पसंती कायम आहेत; पुन्हा प्रयत्न करा."
  ],
  "req.error.profileVerify": [
    "Saved profiles could not be verified.",
    "Saved profiles verify nahi hui.",
    "जतन केलेले प्रोफाइल तपासता आले नाहीत."
  ],
  "req.error.profileRefresh": [
    "Saved lifestyle profiles are unavailable. Refresh to check again.",
    "Saved profiles available nahi. Refresh karke check karein.",
    "जतन केलेले प्रोफाइल उपलब्ध नाहीत. पुन्हा तपासण्यासाठी रिफ्रेश करा."
  ],
  "req.error.matchVerify": [
    "Matching data could not be verified. Please retry.",
    "Matching data verify nahi hua. Dobara try karein.",
    "जुळणीची माहिती तपासता आली नाही. पुन्हा प्रयत्न करा."
  ]
,
"gov.directory": [
    "Configuration directory",
    "Configuration directory",
    "कॉन्फिगरेशन निर्देशिका"
  ],
  "gov.plans": [
    "Service plan directory",
    "Service plan directory",
    "सेवा योजना निर्देशिका"
  ],
  "gov.manage": [
    "Manage active configuration records and their lifecycle.",
    "Configuration records aur lifecycle manage karein.",
    "सक्रिय कॉन्फिगरेशन नोंदी आणि त्यांचे जीवनचक्र व्यवस्थापित करा."
  ],
  "gov.managePlans": [
    "Manage registered service packages. Fees are separate from property consideration.",
    "Registered service packages manage karein. Fees property amount se alag hain.",
    "नोंदणीकृत सेवा पॅकेज व्यवस्थापित करा. शुल्क मालमत्तेच्या रकमेतून वेगळे आहे."
  ],
  "gov.limit": [
    "Latest records to retrieve",
    "Latest records retrieve karein",
    "मागवायच्या नवीनतम नोंदी"
  ],
  "gov.bounded": [
    "Server returns a bounded recent snapshot; older records and audited export require a separate contract.",
    "Server limited recent records deta hai; purane records aur audit export ka alag contract chahiye.",
    "सर्व्हर मर्यादित अलीकडील नोंदी देतो; जुन्या नोंदी व लेखापरीक्षित निर्यातासाठी वेगळा करार आवश्यक आहे."
  ],
  "gov.zones": [
    "Service areas and hours",
    "Service areas aur hours",
    "सेवा क्षेत्रे आणि वेळा"
  ],
  "gov.retrieve": [
    "Retrieving server records.",
    "Server records load ho rahe hain.",
    "सर्व्हरवरील नोंदी मिळवत आहोत."
  ],
  "gov.filter": [
    "Filter current results",
    "Current results filter karein",
    "सध्याचे निकाल फिल्टर करा"
  ],
  "gov.search": [
    "Search name, reference or category",
    "Name, reference ya category search karein",
    "नाव, संदर्भ किंवा श्रेणी शोधा"
  ],
  "gov.resourceType": [
    "Resource type",
    "Resource type",
    "संसाधन प्रकार"
  ],
  "gov.allGroups": [
    "All returned groups",
    "Sabhi returned groups",
    "सर्व मिळालेले गट"
  ],
  "gov.noMasters": [
    "No matching configuration records.",
    "Matching configuration records nahi mile.",
    "जुळणाऱ्या कॉन्फिगरेशन नोंदी नाहीत."
  ],
  "gov.noPlans": [
    "No matching service plans.",
    "Matching service plans nahi mile.",
    "जुळणाऱ्या सेवा योजना नाहीत."
  ],
  "gov.trace": [
    "Trace references",
    "Trace references",
    "मागोवा संदर्भ"
  ],
  "gov.resource": [
    "Resource",
    "Resource",
    "संसाधन"
  ],
  "gov.correlation": [
    "Correlation",
    "Correlation",
    "संबंध"
  ],
  "gov.actor": [
    "Actor",
    "Action karne wala",
    "कृतीकर्ता"
  ],
  "gov.system": [
    "System / unavailable",
    "System / unavailable",
    "प्रणाली / अनुपलब्ध"
  ],
  "gov.noAudit": [
    "No matching audit events in the latest results.",
    "Latest results mein matching audit events nahi mile.",
    "नवीनतम निकालांमध्ये जुळणाऱ्या लेखापरीक्षण घटना नाहीत."
  ],
  "gov.auditSummary": [
    "Latest {count} server audit events. Search filters the returned records only.",
    "Latest {count} server audit events. Search sirf returned records filter karti hai.",
    "सर्व्हरच्या नवीनतम {count} लेखापरीक्षण घटना. शोध फक्त मिळालेल्या नोंदी फिल्टर करतो."
  ]
,
"dash.locale.0": [
    "Staff workspace",
    "Staff workspace",
    "कर्मचारी कार्यक्षेत्र"
  ],
  "dash.locale.1": [
    "Reporting",
    "Reporting",
    "अहवाल"
  ],
  "dash.locale.2": [
    "Operations dashboard",
    "Operations dashboard",
    "कार्यसंचालन डॅशबोर्ड"
  ],
  "dash.locale.3": [
    "Live operating metrics and company service-fee reporting.",
    "Live operations metrics aur company service-fee reports.",
    "थेट कार्यसंचालन मोजमाप आणि कंपनी सेवा शुल्क अहवाल."
  ],
  "dash.locale.4": [
    "Refresh all",
    "Sab refresh karein",
    "सर्व रिफ्रेश करा"
  ],
  "dash.locale.5": [
    "Work queue",
    "Work queue",
    "कामांची रांग"
  ],
  "dash.locale.6": [
    "Compliance",
    "Compliance",
    "अनुपालन"
  ],
  "dash.locale.7": [
    "Attribute studio",
    "Attribute studio",
    "मालमत्ता गुणधर्म व्यवस्थापन"
  ],
  "dash.locale.8": [
    "Media queue",
    "Media queue",
    "माध्यमांची रांग"
  ],
  "dash.locale.9": [
    "Provider health",
    "Provider health",
    "सेवा प्रदात्याची स्थिती"
  ],
  "dash.locale.10": [
    "Privacy cases",
    "Privacy cases",
    "गोपनीयता प्रकरणे"
  ],
  "dash.locale.11": [
    "Operations overview",
    "Operations overview",
    "कार्यसंचालन आढावा"
  ],
  "dash.locale.12": [
    "Deal and ticket totals include all records, not only open cases.",
    "Deal aur ticket totals mein sab records hain, sirf open cases nahi.",
    "व्यवहार व तक्रारींच्या एकूण संख्येत सर्व नोंदी आहेत, केवळ खुली प्रकरणे नाहीत."
  ],
  "dash.locale.13": [
    "Loading operating metrics.",
    "Operations metrics load ho rahe hain.",
    "कार्यसंचालन मोजमाप लोड होत आहेत."
  ],
  "dash.locale.14": [
    "Company service-fee reporting",
    "Company service-fee reporting",
    "कंपनी सेवा शुल्क अहवाल"
  ],
  "dash.locale.15": [
    "All amounts are reported by the billing module. Excludes property consideration and deposits.",
    "Sab amounts billing module se hain. Property amount aur deposits included nahi hain.",
    "सर्व रक्कम बिलिंग विभागातून आली आहे. मालमत्तेची किंमत आणि ठेवी वगळल्या आहेत."
  ],
  "dash.locale.16": [
    "Loading service revenue.",
    "Service revenue load ho raha hai.",
    "सेवा महसूल लोड होत आहे."
  ],
  "dash.locale.17": [
    "Service-level monitoring",
    "Service-level monitoring",
    "सेवा पातळी निरीक्षण"
  ],
  "dash.locale.18": [
    "Loading SLA metrics.",
    "SLA metrics load ho rahe hain.",
    "SLA मोजमाप लोड होत आहेत."
  ],
  "dash.locale.19": [
    "Leads past SLA date (all states)",
    "SLA date se overdue leads (sab states)",
    "SLA तारीख उलटलेल्या लीड्स (सर्व अवस्था)"
  ],
  "dash.locale.20": [
    "Unresolved tickets past SLA",
    "SLA date se overdue unresolved tickets",
    "SLA तारीख उलटलेल्या अनिर्णित तक्रारी"
  ],
  "dash.locale.21": [
    "Evaluated",
    "Evaluate kiya gaya",
    "मूल्यमापन"
  ],
  "dash.locale.22": [
    "Listing and deal pipeline",
    "Listing aur deal pipeline",
    "मालमत्ता सूची आणि व्यवहार प्रवाह"
  ],
  "dash.locale.23": [
    "Loading pipeline.",
    "Pipeline load ho rahi hai.",
    "प्रवाह लोड होत आहे."
  ],
  "dash.locale.24": [
    "Listings by status",
    "Status ke hisaab se listings",
    "स्थितीनुसार मालमत्ता सूची"
  ],
  "dash.locale.25": [
    "Deals by stage",
    "Stage ke hisaab se deals",
    "टप्प्यानुसार व्यवहार"
  ],
  "dash.locale.26": [
    "No listings recorded.",
    "Listings record nahi hui hain.",
    "मालमत्ता सूची नोंदवलेल्या नाहीत."
  ],
  "dash.locale.27": [
    "No deals recorded.",
    "Deals record nahi hui hain.",
    "व्यवहार नोंदवलेले नाहीत."
  ],
  "dash.locale.28": [
    "Audited export",
    "Audited export",
    "लेखापरीक्षित निर्यात"
  ],
  "dash.locale.29": [
    "Export the returned operational summary. Your reason is recorded in the server audit log.",
    "Operational summary export karein. Reason server audit log mein record hota hai.",
    "मिळालेला कार्यसंचालन सारांश निर्यात करा. कारण सर्व्हर लेखापरीक्षण नोंदीत नोंदवले जाते."
  ],
  "dash.locale.30": [
    "Export reason",
    "Export ka reason",
    "निर्यात करण्याचे कारण"
  ],
  "dash.locale.31": [
    "Describe the operational purpose",
    "Operational purpose batayein",
    "कार्यसंचालन उद्देश स्पष्ट करा"
  ],
  "dash.locale.32": [
    "Download summary (JSON)",
    "Summary download karein (JSON)",
    "सारांश डाउनलोड करा (JSON)"
  ],
  "dash.locale.33": [
    "Exporting…",
    "Export ho raha hai…",
    "निर्यात होत आहे…"
  ],
  "dash.locale.34": [
    "Sign in again to view reporting data.",
    "Reports dekhne ke liye dobara sign in karein.",
    "अहवाल पाहण्यासाठी पुन्हा साइन इन करा."
  ],
  "dash.locale.35": [
    "Published listings",
    "Published listings",
    "प्रकाशित मालमत्ता सूची"
  ],
  "dash.locale.36": [
    "Leads",
    "Leads",
    "लीड्स"
  ],
  "dash.locale.37": [
    "Completed visits",
    "Completed visits",
    "पूर्ण झालेल्या भेटी"
  ],
  "dash.locale.38": [
    "Deals (all records)",
    "Deals (sab records)",
    "व्यवहार (सर्व नोंदी)"
  ],
  "dash.locale.39": [
    "Issued service invoices",
    "Issued service invoices",
    "जारी केलेली सेवा चलने"
  ],
  "dash.locale.40": [
    "Support tickets (all records)",
    "Support tickets (sab records)",
    "सहाय्य तक्रारी (सर्व नोंदी)"
  ],
  "dash.locale.41": [
    "Total invoiced",
    "Total invoiced",
    "एकूण चलन रक्कम"
  ],
  "dash.locale.42": [
    "Invoices marked paid",
    "Paid mark kiye invoices",
    "भरलेली म्हणून नोंदवलेली चलने"
  ],
  "dash.locale.43": [
    "Refund records",
    "Refund records",
    "परतावा नोंदी"
  ],
  "dash.locale.44": [
    "Credit notes",
    "Credit notes",
    "जमा पत्रे"
  ],
  "dash.locale.45": [
    "Returned report could not be verified.",
    "Returned report verify nahi hui.",
    "मिळालेल्या अहवालाची पडताळणी झाली नाही."
  ],
  "dash.locale.46": [
    "Report access denied.",
    "Report access denied.",
    "अहवाल प्रवेश नाकारला."
  ],
  "dash.locale.47": [
    "This report is not deployed on the running API.",
    "Yeh report running API par deployed nahi hai.",
    "हा अहवाल चालू API वर उपलब्ध नाही."
  ],
  "dash.locale.48": [
    "Could not retrieve report. Retry.",
    "Report load nahi hui. Retry karein.",
    "अहवाल मिळाला नाही. पुन्हा प्रयत्न करा."
  ],
  "dash.locale.49": [
    "Export response could not be verified.",
    "Export response verify nahi hua.",
    "निर्यात प्रतिसादाची पडताळणी झाली नाही."
  ],
  "dash.locale.50": [
    "Audited summary export returned.",
    "Audited summary export mila.",
    "लेखापरीक्षित सारांश निर्यात मिळाली."
  ],
  "dash.locale.51": [
    "Export could not be confirmed. Retry only after checking the audit log.",
    "Export confirm nahi hua. Audit log check karke hi retry karein.",
    "निर्यातीची पुष्टी झाली नाही. लेखापरीक्षण नोंद तपासूनच पुन्हा प्रयत्न करा."
  ],
  "dash.locale.52": [
    "{count} listings",
    "{count} listings",
    "{count} मालमत्ता सूची"
  ],
  "dash.locale.53": [
    "{count} deals",
    "{count} deals",
    "{count} व्यवहार"
  ],
  "dash.locale.54": [
    "HandoverPending",
    "Handover pending",
    "ताबा प्रलंबित"
  ],
  "dash.locale.55": [
    "DueDiligence",
    "Due diligence",
    "कागदपत्रांची पडताळणी"
  ],
  "dash.locale.56": [
    "Verification",
    "Verification",
    "पडताळणी"
  ]
,
"short.title": [
    "Shared shortlists & visit planner",
    "Shared shortlists aur visit planner",
    "सामायिक घरांची यादी आणि भेट नियोजन"
  ],
  "short.intro": [
    "Organize saved homes, discuss choices and plan visits. Saving or planning does not reserve a home.",
    "Saved homes organize karein, choices discuss karein aur visits plan karein. Isse property reserve nahi hoti.",
    "जतन केलेली घरे व्यवस्थित ठेवा, पर्यायांवर चर्चा करा आणि भेटींचे नियोजन करा. यामुळे घर आरक्षित होत नाही."
  ],
  "short.lists": [
    "Your shared shortlists",
    "Aapki shared shortlists",
    "तुमच्या सामायिक याद्या"
  ],
  "short.empty": [
    "No shared shortlists yet.",
    "Abhi koi shared shortlist nahi hai.",
    "अजून कोणतीही सामायिक यादी नाही."
  ],
  "short.name": [
    "Shortlist name",
    "Shortlist ka naam",
    "यादीचे नाव"
  ],
  "short.create": [
    "Create shortlist",
    "Shortlist banayein",
    "यादी तयार करा"
  ],
  "short.access": [
    "Your access",
    "Aapka access",
    "तुमचा प्रवेश"
  ],
  "short.addSaved": [
    "Add saved homes",
    "Saved homes add karein",
    "जतन केलेली घरे जोडा"
  ],
  "short.eligible": [
    "Only saved homes confirmed in current public results can be added.",
    "Current public results mein confirmed saved homes hi add ho sakte hain.",
    "सध्याच्या सार्वजनिक निकालांमध्ये पुष्टी झालेली जतन केलेली घरेच जोडता येतात."
  ],
  "short.add": [
    "Add",
    "Add karein",
    "जोडा"
  ],
  "short.explore": [
    "Explore and save homes",
    "Ghar explore aur save karein",
    "घरे शोधा आणि जतन करा"
  ],
  "short.include": [
    "Include in visit plan",
    "Visit plan mein include karein",
    "भेट नियोजनात समाविष्ट करा"
  ],
  "short.unavailable": [
    "Current public availability could not be confirmed.",
    "Current public availability confirm nahi hui.",
    "सध्याची सार्वजनिक उपलब्धता पुष्टी झाली नाही."
  ],
  "short.remove": [
    "Remove from this shortlist",
    "Is shortlist se hatayein",
    "या यादीतून काढा"
  ],
  "short.confirmRemove": [
    "Remove this home from this shared list? Your private saved homes remain unchanged.",
    "Is home ko shared list se hatayein? Private saved homes same rahenge.",
    "हे घर सामायिक यादीतून काढायचे? तुमच्या खाजगी जतन केलेल्या घरांमध्ये बदल होणार नाही."
  ],
  "short.confirm": [
    "Confirm",
    "Confirm karein",
    "पुष्टी करा"
  ],
  "short.you": [
    "You",
    "Aap",
    "तुम्ही"
  ],
  "short.member": [
    "Member",
    "Member",
    "सदस्य"
  ],
  "short.comment": [
    "Comment about this home (avoid personal information)",
    "Is home par comment (personal data na likhein)",
    "या घराविषयी टिप्पणी (वैयक्तिक माहिती टाळा)"
  ],
  "short.post": [
    "Post comment",
    "Comment post karein",
    "टिप्पणी नोंदवा"
  ],
  "short.noItems": [
    "No homes in this shortlist.",
    "Is shortlist mein koi home nahi hai.",
    "या यादीत कोणतेही घर नाही."
  ],
  "short.members": [
    "Member access",
    "Member access",
    "सदस्य प्रवेश"
  ],
  "short.invitePending": [
    "New sharing invitations are temporarily unavailable. Existing access can be revoked by the list owner.",
    "New sharing invites abhi unavailable hain. List owner existing access hata sakta hai.",
    "नवीन सामायिक आमंत्रणे तात्पुरती उपलब्ध नाहीत. यादीचा मालक विद्यमान प्रवेश रद्द करू शकतो."
  ],
  "short.pendingInvite": [
    "Unclaimed invitation",
    "Unclaimed invitation",
    "स्वीकारलेले नसलेले आमंत्रण"
  ],
  "short.revoke": [
    "Revoke access",
    "Access revoke karein",
    "प्रवेश रद्द करा"
  ],
  "short.noMembers": [
    "No other recorded members.",
    "Koi aur recorded member nahi hai.",
    "इतर नोंदणीकृत सदस्य नाहीत."
  ],
  "short.plan": [
    "Plan property visits",
    "Property visits plan karein",
    "मालमत्ता भेटींचे नियोजन"
  ],
  "short.planNotice": [
    "Select up to five homes. Suggested times are not confirmed slots, holds or bookings. Book each visit separately.",
    "Paanch tak homes select karein. Suggested times confirmed slots, holds ya bookings nahi hain. Har visit separately book karein.",
    "पाचपर्यंत घरे निवडा. सुचवलेल्या वेळा निश्चित स्लॉट, राखीव वेळा किंवा बुकिंग नाहीत. प्रत्येक भेट स्वतंत्रपणे बुक करा."
  ],
  "short.selected": [
    "{count} of 5 homes selected",
    "5 mein se {count} homes selected",
    "५ पैकी {count} घरे निवडली"
  ],
  "short.date": [
    "Preferred date (tomorrow or later)",
    "Preferred date (kal ya baad mein)",
    "पसंतीची तारीख (उद्या किंवा नंतर)"
  ],
  "short.buffer": [
    "Travel buffer (minutes)",
    "Travel buffer (minutes)",
    "प्रवासासाठी राखीव वेळ (मिनिटे)"
  ],
  "short.suggest": [
    "Get visit suggestions",
    "Visit suggestions dekhein",
    "भेटींच्या सूचना मिळवा"
  ],
  "short.individual": [
    "Open property to book individually",
    "Individual visit book karne ke liye property kholein",
    "स्वतंत्र भेट बुक करण्यासाठी मालमत्ता उघडा"
  ],
  "short.confirmed": [
    "Change confirmed by server.",
    "Server ne change confirm kiya.",
    "सर्व्हरने बदलाची पुष्टी केली."
  ],
  "short.unconfirmed": [
    "This change could not be confirmed. Refresh and review the server records before retrying.",
    "Change confirm nahi hua. Dobara try karne se pehle refresh aur server records check karein.",
    "या बदलाची पुष्टी झाली नाही. पुन्हा प्रयत्न करण्यापूर्वी रिफ्रेश करून सर्व्हरवरील नोंदी तपासा."
  ],
  "short.loadError": [
    "Shortlist or published homes could not be verified. Refresh to retry.",
    "Shortlist ya published homes verify nahi hue. Refresh karke retry karein.",
    "यादी किंवा प्रकाशित घरे तपासता आली नाहीत. रिफ्रेश करून पुन्हा प्रयत्न करा."
  ],
  "short.planError": [
    "Visit suggestions could not be verified. Change the date or selections and retry.",
    "Visit suggestions verify nahi hui. Date ya selections badalkar retry karein.",
    "भेटींच्या सूचना तपासता आल्या नाहीत. तारीख किंवा निवड बदलून पुन्हा प्रयत्न करा."
  ],
  "short.viewer": [
    "Viewer",
    "Viewer",
    "पाहणारा"
  ],
  "short.editor": [
    "Editor",
    "Editor",
    "संपादक"
  ],
  "short.savedIntro": [
    "Account-synced saved homes. Saving does not reserve a property.",
    "Account synced saved homes. Save karne se property reserve nahi hoti.",
    "खात्याशी समक्रमित जतन केलेली घरे. जतन केल्याने मालमत्ता आरक्षित होत नाही."
  ],
  "short.savedLoading": [
    "Loading saved homes.",
    "Saved homes load ho rahe hain.",
    "जतन केलेली घरे लोड होत आहेत."
  ],
  "short.savedError": [
    "Saved homes could not be confirmed. Refresh before retrying a change.",
    "Saved homes confirm nahi hue. Change retry karne se pehle refresh karein.",
    "जतन केलेल्या घरांची पुष्टी झाली नाही. बदल पुन्हा करण्यापूर्वी रिफ्रेश करा."
  ],
  "short.saveHome": [
    "Save a home from discovery to compare it later.",
    "Baad mein compare karne ke liye discovery se home save karein.",
    "नंतर तुलना करण्यासाठी शोधातून घर जतन करा."
  ],
  "short.savedCount": [
    "{count} saved homes",
    "{count} saved homes",
    "{count} जतन केलेली घरे"
  ],
  "short.savedDate": [
    "Saved {date}",
    "{date} ko save kiya",
    "{date} रोजी जतन केले"
  ],
  "short.checkingPublic": [
    "Checking current published details.",
    "Current published details check ho rahi hain.",
    "सध्याचे प्रकाशित तपशील तपासत आहोत."
  ]
,
  "revision.heading": ["Listing preview and revision history", "Listing preview aur revision history", "मालमत्तेचे पूर्वावलोकन आणि बदलांचा इतिहास"],
  "revision.loading": ["Checking current listing and revision history.", "Current listing aur changes check ho rahe hain.", "सध्याची मालमत्ता आणि बदल तपासत आहोत."],
  "revision.current": ["Current saved property", "Current saved property", "सध्या जतन केलेली मालमत्ता"],
  "revision.approval": ["Current revision owner approval", "Current revision ki owner approval", "सध्याच्या आवृत्तीला मालकाची मंजुरी"],
  "revision.recorded": ["Recorded", "Record ho gaya", "नोंद झाली"],
  "revision.notRecorded": ["Not recorded", "Record nahi hua", "नोंद झालेली नाही"],
  "revision.edit": ["Edit saved draft", "Saved draft edit karein", "जतन केलेला मसुदा संपादित करा"],
  "revision.documents": ["Review document requirements", "Zaroori documents dekhein", "आवश्यक कागदपत्रे पहा"],
  "revision.approve": ["Review and approve revision", "Revision review aur approve karein", "आवृत्ती तपासा आणि मंजूर करा"],
  "revision.submit": ["Submit for verification", "Verification ke liye submit karein", "पडताळणीसाठी सादर करा"],
  "revision.confirmSubmit": ["Confirm submission of revision {version}.", "Revision {version} ka submission confirm karein.", "आवृत्ती {version} सादर करण्याची पुष्टी करा."],
  "revision.confirmApprove": ["Confirm approval of revision {version}.", "Revision {version} ka approval confirm karein.", "आवृत्ती {version} मंजूर करण्याची पुष्टी करा."],
  "revision.previewNotice": ["This is the saved revision, not publication approval.", "Yeh saved revision hai, publication approval nahi.", "ही जतन केलेली आवृत्ती आहे, प्रकाशनाची मंजुरी नाही."],
  "revision.verification": ["Submitted for independent verification", "Independent verification ke liye submit hua", "स्वतंत्र पडताळणीसाठी सादर केले"],
  "revision.gates": ["Publication requires accepted documents, broker-risk clearance, service mandate and company compliance. Review your document requirements or contact support.", "Publication ke liye accepted documents, broker-risk clearance, service mandate aur company compliance chahiye. Documents dekhein ya support se contact karein.", "प्रकाशनासाठी मंजूर कागदपत्रे, दलाल जोखीम मंजुरी, सेवा आदेश आणि कंपनी अनुपालन आवश्यक आहे. कागदपत्रे तपासा किंवा मदतीसाठी संपर्क करा."],
  "revision.published": ["The server records this listing as Published.", "Server par listing Published record hai.", "सर्व्हरवर ही मालमत्ता प्रकाशित म्हणून नोंदली आहे."],
  "intake.rejected": ["The server rejected this request and no new matching record was found. Review the details or contact support.", "Server ne request reject ki aur koi naya matching record nahi mila. Details check karein ya support se contact karein.", "सर्व्हरने विनंती नाकारली आणि नवीन जुळणारी नोंद सापडली नाही. तपशील तपासा किंवा मदतीसाठी संपर्क करा."]
,
  "revision.documentGateTitle": ["Publication document checks", "Publication ke document checks", "प्रकाशनासाठी कागदपत्रांची पडताळणी"],
  "revision.documentCount": ["{accepted} of {total} mandatory G0/G1 documents accepted", "{total} mein se {accepted} mandatory G0/G1 documents accepted", "{total} पैकी {accepted} आवश्यक G0/G1 कागदपत्रे मंजूर"],
  "revision.docsPassed": ["G0 and G1 document checks returned as passed. Other publication requirements still apply.", "G0 aur G1 document checks passed hain. Publication ki baaki requirements abhi bhi applicable hain.", "G0 आणि G1 कागदपत्र तपासणी पूर्ण झाली. प्रकाशनासाठी इतर अटी लागू आहेत."],
  "revision.docsPending": ["Document checks are not complete. Review the checklist.", "Document checks complete nahi hain. Checklist dekhein.", "कागदपत्र तपासणी अपूर्ण आहे. यादी पहा."],
  "revision.docsUnknown": ["Document check status could not be confirmed. Review the document checklist.", "Document check status confirm nahi hua. Checklist dekhein.", "कागदपत्र तपासणीची स्थिती निश्चित झाली नाही. कागदपत्रांची यादी पहा."]
};
export function normalizeLocale(value:unknown):Locale{return LOCALES.includes(value as Locale)?value as Locale:DEFAULT_LOCALE;}
const englishLabels=new Map(Object.entries(messages).map(([key,value])=>[value[0],key]));
const missing=new Set<string>();
export function missingTranslationKeys():string[]{return [...missing].sort();}
export function translate(locale:Locale,key:string,params:Readonly<Record<string,string|number>>={}):string{
 const entry=messages[key];if(!entry){missing.add(key);return messages['common.unavailable']![LOCALES.indexOf(locale)]??messages['common.unavailable']![0];}
 const index=LOCALES.indexOf(locale);const value=entry[index]||entry[0];return value.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g,(match,name:string)=>Object.prototype.hasOwnProperty.call(params,name)?String(params[name]):match);
}
/** Call only for known application labels/enum projections, not customer-entered content. */
export function localizeLabel(locale:Locale,value:string):string{const key=englishLabels.get(value);return key?translate(locale,key):value;}
export function formatIndianMoney(paise:number):string{return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(paise/100);}

const canonicalStatusKeys:Readonly<Record<string,string>>={"UnderReview":"status.underReview","VerificationPending":"status.pending","NotVerified":"status.notVerified","Published":"status.published","Draft":"status.draft","Submitted":"status.submitted","Approved":"status.approved","Rejected":"status.rejected","Pending":"status.pending","Cancelled":"status.cancelled","Withdrawn":"status.withdrawn","Accepted":"status.accepted","Expired":"status.expired","Rescheduled":"status.rescheduled","Scheduled":"status.scheduled","Completed":"status.completed","Closed":"status.closed","Open":"status.open","Failed":"status.failed","Processing":"status.processing","Blocked":"status.blocked","Active":"status.active","Inactive":"status.inactive","Sale":"status.sale","Rent":"status.rent","Owner":"status.owner","Buyer":"status.buyer","Tenant":"status.tenant","Paid":"status.paid","Unpaid":"status.unpaid","Refunded":"status.refunded","Verified":"status.verified","Unavailable":"status.unavailable","New":"status.acqNew","ContactVerificationPending":"status.acqContactVerificationPending","Contacted":"status.acqContacted","AssistanceScheduled":"status.acqAssistanceScheduled","OwnerDraftLinked":"status.acqOwnerDraftLinked","EvidencePending":"status.acqEvidencePending","IndependentReview":"status.acqIndependentReview","Duplicate":"status.acqDuplicate","Ineligible":"status.acqIneligible","ClosedWithoutListing":"status.acqClosedWithoutListing","Qualified":"status.acqQualified","Searching":"status.acqSearching","SuitableMatchesAvailable":"status.acqSuitableMatchesAvailable","CustomerReviewing":"status.acqCustomerReviewing","EnquiryVisitLinked":"status.acqEnquiryVisitLinked","Converted":"status.acqConverted","Paused":"status.acqPaused","ClosedUnmatched":"status.acqClosedUnmatched","Recorded":"status.acqRecorded","Corrected":"status.acqCorrected","Normal":"status.acqNormal","PostPossessionGrievance":"status.supportPostPossessionGrievance","General":"status.supportGeneral","PrivacyRights":"status.supportPrivacyRights","DocumentDispute":"status.supportDocumentDispute","PaymentDispute":"status.supportPaymentDispute","Assigned":"admin.managementLocale.213","Resolved":"status.supportResolved","VisitPlanned":"status.crmVisitPlanned","OfferRaised":"status.crmOfferRaised","Lost":"status.crmLost"};
export function localizeStatus(locale:Locale,value:unknown):string{if(typeof value!=='string')return value==null?'':String(value);const key=Object.prototype.hasOwnProperty.call(canonicalStatusKeys,value)?canonicalStatusKeys[value]:undefined;return key?translate(locale,key):localizeLabel(locale,value);}

/** Locale-aware feedback for known application-generated status receipts, never customer text. */
export function localizeWorkflowFeedback(locale:Locale,value:string):string{const prefixes:ReadonlyArray<readonly [string,string]>=[['Existing enquiry: ','property.enquiryExisting'],['Enquiry received: ','property.enquiryReceived'],['Offer recorded: ','property.offerRecorded']];for(const [prefix,key] of prefixes){if(value.startsWith(prefix)){const status=value.slice(prefix.length);if(status&&/^[A-Za-z][A-Za-z _-]{0,80}$/.test(status))return translate(locale,key,{status:localizeStatus(locale,status)});}}return localizeLabel(locale,value);}
