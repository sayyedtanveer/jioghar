using System.Text.Json;

namespace JioGhar.SharedKernel;

/// <summary>
/// Multilingual support for English (en), Hinglish in Latin script (hi-latn), and Marathi in Devanagari script (mr).
/// Default fallback is always English (en). Legal documents are never auto-translated.
/// </summary>
public static class LocalizationCatalog
{
    public static readonly string[] SupportedLanguages = ["en", "hi-latn", "mr"];

    public static string NormalizeLanguage(string? lang)
    {
        var raw = (lang ?? string.Empty).Trim().ToLowerInvariant();
        if (raw.StartsWith("hi-latn", StringComparison.Ordinal) || raw == "hinglish" || raw == "hi")
            return "hi-latn";
        if (raw.StartsWith("mr", StringComparison.Ordinal) || raw == "marathi")
            return "mr";
        return "en";
    }

    public static string ResolveFromJson(string defaultEn, string? translationsJson, string? lang)
    {
        var target = NormalizeLanguage(lang);
        if (string.IsNullOrWhiteSpace(translationsJson) || translationsJson == "{}")
            return defaultEn;
        try
        {
            using var doc = JsonDocument.Parse(translationsJson);
            if (doc.RootElement.TryGetProperty(target, out var val) && val.ValueKind == JsonValueKind.String)
            {
                var s = val.GetString();
                if (!string.IsNullOrWhiteSpace(s)) return s;
            }
            if (doc.RootElement.TryGetProperty("en", out var enVal) && enVal.ValueKind == JsonValueKind.String)
            {
                var s = enVal.GetString();
                if (!string.IsNullOrWhiteSpace(s)) return s;
            }
        }
        catch (JsonException) { }
        return defaultEn;
    }

    public static object GetLocalizedCatalogue(string? lang)
    {
        var l = NormalizeLanguage(lang);
        return new
        {
            Language = l,
            SupportedLanguages,
            FallbackLanguage = "en",
            Filters = l switch
            {
                "hi-latn" => new Dictionary<string, string>
                {
                    ["intent_buy"] = "Kharidna (Buy)",
                    ["intent_rent"] = "Kiraya (Rent)",
                    ["sort_newest"] = "Naye Listings",
                    ["sort_price_asc"] = "Kam se Zyada Budget",
                    ["sort_price_desc"] = "Zyada se Kam Budget",
                    ["bhk"] = "BHK / Room Config",
                    ["furnishing"] = "Furnishing",
                    ["parking"] = "Parking",
                    ["pet_friendly"] = "Pets Allowed",
                    ["amenities"] = "Society Amenities"
                },
                "mr" => new Dictionary<string, string>
                {
                    ["intent_buy"] = "खरेदी (Buy)",
                    ["intent_rent"] = "भाडे (Rent)",
                    ["sort_newest"] = "नवीन प्रॉपर्टी",
                    ["sort_price_asc"] = "कमी ते जास्त किंमत",
                    ["sort_price_desc"] = "जास्त ते कमी किंमत",
                    ["bhk"] = "BHK / खोली रचना",
                    ["furnishing"] = "फर्निशिंग",
                    ["parking"] = "पार्किंग",
                    ["pet_friendly"] = "पाळीव प्राण्यांना परवानगी",
                    ["amenities"] = "सोसायटी सुविधा"
                },
                _ => new Dictionary<string, string>
                {
                    ["intent_buy"] = "Buy",
                    ["intent_rent"] = "Rent",
                    ["sort_newest"] = "Newest",
                    ["sort_price_asc"] = "Price: Low to High",
                    ["sort_price_desc"] = "Price: High to Low",
                    ["bhk"] = "BHK Configuration",
                    ["furnishing"] = "Furnishing",
                    ["parking"] = "Parking",
                    ["pet_friendly"] = "Pet Friendly",
                    ["amenities"] = "Society Amenities"
                }
            },
            MatchingReasons = l switch
            {
                "hi-latn" => new Dictionary<string, string>
                {
                    ["BUDGET_WITHIN_LIMIT"] = "Aapke budget ke andar hai",
                    ["LOCALITY_MATCH"] = "Aapki pasandida locality mein hai",
                    ["MIN_BEDROOMS"] = "Aapki BHK requirement match karti hai",
                    ["PET_FRIENDLY"] = "Pet-friendly property hai",
                    ["PARKING_CAR"] = "Car parking available hai"
                },
                "mr" => new Dictionary<string, string>
                {
                    ["BUDGET_WITHIN_LIMIT"] = "तुमच्या बजेटमध्ये आहे",
                    ["LOCALITY_MATCH"] = "तुमच्या पसंतीच्या परिसरात आहे",
                    ["MIN_BEDROOMS"] = "तुमची BHK गरज जुळते",
                    ["PET_FRIENDLY"] = "पाळीव प्राण्यांसाठी अनुकूल आहे",
                    ["PARKING_CAR"] = "कार पार्किंग उपलब्ध आहे"
                },
                _ => new Dictionary<string, string>
                {
                    ["BUDGET_WITHIN_LIMIT"] = "Within your budget limit",
                    ["LOCALITY_MATCH"] = "In your preferred locality",
                    ["MIN_BEDROOMS"] = "Matches your bedroom requirement",
                    ["PET_FRIENDLY"] = "Pet-friendly policy",
                    ["PARKING_CAR"] = "Car parking available"
                }
            },
            ErrorCodes = l switch
            {
                "hi-latn" => new Dictionary<string, string>
                {
                    ["IF_MATCH_REQUIRED"] = "Save karne ke liye latest version header zaroori hai.",
                    ["PRECONDITION_FAILED"] = "Yeh record kisi aur device par update ho chuka hai; reload karein.",
                    ["SLOT_CONFLICT"] = "Yeh visit slot pehle se book hai; dusra samay chunein.",
                    ["LAST_ADMIN_PROTECTED"] = "Aakhri active Administrator role nahi hataya ja sakta.",
                    ["PROHIBITED_ATTRIBUTE_POLICY"] = "Bhedbhaav wale personal filters allowed nahi hain."
                },
                "mr" => new Dictionary<string, string>
                {
                    ["IF_MATCH_REQUIRED"] = "जतन करण्यासाठी नवीनतम आवृत्ती (If-Match) आवश्यक आहे.",
                    ["PRECONDITION_FAILED"] = "हा डेटा इतरत्र बदलला आहे; कृपया रीलोड करा.",
                    ["SLOT_CONFLICT"] = "ही भेट वेळ आधीच बुक आहे; दुसरी वेळ निवडा.",
                    ["LAST_ADMIN_PROTECTED"] = "शेवटचा सक्रिय Administrator रोल काढता येत नाही.",
                    ["PROHIBITED_ATTRIBUTE_POLICY"] = "भेदभाव करणारे वैयक्तिक निकष अनुमत नाहीत."
                },
                _ => new Dictionary<string, string>
                {
                    ["IF_MATCH_REQUIRED"] = "If-Match revision header is required.",
                    ["PRECONDITION_FAILED"] = "Stale version; reload before saving.",
                    ["SLOT_CONFLICT"] = "Selected visit slot is already booked.",
                    ["LAST_ADMIN_PROTECTED"] = "Cannot remove the last active Administrator.",
                    ["PROHIBITED_ATTRIBUTE_POLICY"] = "Discriminatory or sensitive personal criteria are prohibited."
                }
            },
            ServicePlans = l switch
            {
                "hi-latn" => new Dictionary<string, string>
                {
                    ["FREE_LISTING"] = "Free Direct-Owner Listing aur Smart Match",
                    ["MANAGED_RENTAL"] = "Managed Rental Closure (sirf safal deal par fee)",
                    ["MEDIA_360"] = "Verified Photo aur 360 Virtual Tour Capture",
                    ["MANAGED_RESALE"] = "Managed Resale Assistance aur Legal Coordination"
                },
                "mr" => new Dictionary<string, string>
                {
                    ["FREE_LISTING"] = "मोफत थेट-मालक लिस्टिंग आणि स्मार्ट मॅच",
                    ["MANAGED_RENTAL"] = "मॅनेज्ड रेंटल क्लोजर (फक्त यशस्वी करारावर शुल्क)",
                    ["MEDIA_360"] = "सत्यापित फोटो आणि 360 व्हर्च्युअल टूर कॅप्चर",
                    ["MANAGED_RESALE"] = "मॅनेज्ड रीसेल सहाय्य आणि कायदेशीर समन्वय"
                },
                _ => new Dictionary<string, string>
                {
                    ["FREE_LISTING"] = "Free Direct-Owner Listing & Smart Match",
                    ["MANAGED_RENTAL"] = "Managed Rental Closure (payable on milestone)",
                    ["MEDIA_360"] = "Verified Photography & 360 Virtual Tour Capture",
                    ["MANAGED_RESALE"] = "Managed Resale Assistance & Legal Coordination"
                }
            },
            NotificationTemplates = new[]
            {
                new
                {
                    Code = "NEW_MATCH_ALERT",
                    PushTitle = l == "mr" ? "नवीन प्रॉपर्टी जुळली!" : l == "hi-latn" ? "Naya Ghar Match Hua!" : "New Property Match!",
                    SmsBody = l == "mr" ? "JioGhar: तुमच्या निकषांशी जुळणारी नवीन प्रॉपर्टी उपलब्ध आहे." : l == "hi-latn" ? "JioGhar: Aapki requirement se match karti nayi property live hui hai." : "JioGhar: A new verified listing matches your saved requirement."
                },
                new
                {
                    Code = "VISIT_CONFIRMED",
                    PushTitle = l == "mr" ? "भेट निश्चित झाली" : l == "hi-latn" ? "Visit Confirm Ho Gayi" : "Property Visit Confirmed",
                    SmsBody = l == "mr" ? "JioGhar: तुमची प्रॉपर्टी भेट निश्चित झाली आहे." : l == "hi-latn" ? "JioGhar: Aapki property visit confirm ho gayi hai." : "JioGhar: Your property visit slot has been confirmed."
                },
                new
                {
                    Code = "OFFER_RECEIVED",
                    PushTitle = l == "mr" ? "नवीन ऑफर प्राप्त झाली" : l == "hi-latn" ? "Naya Offer Aaya Hai" : "New Offer Received",
                    SmsBody = l == "mr" ? "JioGhar: तुमच्या प्रॉपर्टीसाठी नवीन ऑफर प्राप्त झाली आहे." : l == "hi-latn" ? "JioGhar: Aapki property par naya offer aaya hai." : "JioGhar: You have received a new offer on your listing."
                }
            }
        };
    }

    public static string GetSeededAttributeTranslationsJson(string attributeKey) => attributeKey switch
    {
        "bhk_config" => "{\"en\":\"BHK Configuration\",\"hi-latn\":\"BHK / Kamre\",\"mr\":\"BHK रचना\"}",
        "furnishing" => "{\"en\":\"Furnishing\",\"hi-latn\":\"Furnishing\",\"mr\":\"फर्निशिंग\"}",
        "parking_car" => "{\"en\":\"Car Parking\",\"hi-latn\":\"Car Parking\",\"mr\":\"कार पार्किंग\"}",
        "pet_friendly" => "{\"en\":\"Pet Friendly\",\"hi-latn\":\"Pets Allowed\",\"mr\":\"पाळीव प्राणी अनुमत\"}",
        "smoke_free" => "{\"en\":\"Smoke Free\",\"hi-latn\":\"No Smoking\",\"mr\":\"धूम्रपान निषिद्ध\"}",
        "has_lift" => "{\"en\":\"Elevator / Lift\",\"hi-latn\":\"Lift Available\",\"mr\":\"लिफ्ट उपलब्ध\"}",
        "power_backup" => "{\"en\":\"Power Backup\",\"hi-latn\":\"Bijli Backup\",\"mr\":\"वीज बॅकअप\"}",
        "ev_charging" => "{\"en\":\"EV Charging\",\"hi-latn\":\"EV Charging Point\",\"mr\":\"ईव्ही चार्जिंग\"}",
        "step_free_access" => "{\"en\":\"Step-Free Access\",\"hi-latn\":\"Seedhi-Free Entry\",\"mr\":\"पायऱ्यांशिवाय प्रवेश\"}",
        "lock_in_months" => "{\"en\":\"Lock-in Period\",\"hi-latn\":\"Lock-in Samay\",\"mr\":\"लॉक-इन कालावधी\"}",
        "balconies" => "{\"en\":\"Balconies\",\"hi-latn\":\"Balcony\",\"mr\":\"बाल्कनी\"}",
        "wfh_fiber_ready" => "{\"en\":\"Fiber Internet Ready\",\"hi-latn\":\"Wi-Fi / Fiber Ready\",\"mr\":\"फायबर इंटरनेट सज्ज\"}",
        "study_room" => "{\"en\":\"Study / Home Office Room\",\"hi-latn\":\"Study / WFH Room\",\"mr\":\"अभ्यास / वर्क फ्रॉम होम खोली\"}",
        "carpet_area_sqft" => "{\"en\":\"Carpet Area\",\"hi-latn\":\"Carpet Area\",\"mr\":\"कार्पेट क्षेत्रफळ\"}",
        "floor_number" => "{\"en\":\"Floor Number\",\"hi-latn\":\"Manzil (Floor)\",\"mr\":\"मजला क्रमांक\"}",
        "property_age_years" => "{\"en\":\"Property Age\",\"hi-latn\":\"Property Kitni Purani\",\"mr\":\"प्रॉपर्टीचे वय\"}",
        "facing" => "{\"en\":\"Orientation / Facing\",\"hi-latn\":\"Disha (Facing)\",\"mr\":\"दिशा\"}",
        "society_security_cctv" => "{\"en\":\"24x7 Security & CCTV\",\"hi-latn\":\"24x7 Security & CCTV\",\"mr\":\"24x7 सुरक्षा आणि सीसीटीव्ही\"}",
        "society_gym" => "{\"en\":\"Gymnasium\",\"hi-latn\":\"Society Gym\",\"mr\":\"जिम\"}",
        "max_occupancy" => "{\"en\":\"Maximum Occupancy\",\"hi-latn\":\"Kitne Log Reh Sakte Hain\",\"mr\":\"कमाल रहिवासी क्षमता\"}",
        "notice_period_days" => "{\"en\":\"Notice Period\",\"hi-latn\":\"Notice Period\",\"mr\":\"नोटीस कालावधी\"}",
        "inventory_verified" => "{\"en\":\"Move-in Inventory Included\",\"hi-latn\":\"Samaan Ki List Shamil\",\"mr\":\"मूव्ह-इन यादी समाविष्ट\"}",
        _ => "{}"
    };
}
