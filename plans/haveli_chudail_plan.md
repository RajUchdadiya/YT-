# Long video plan: "Purani Haveli Ki Safed Chudail" (episode 1, Hindi, 16:9, 2D)

**Upload target:** Friday 1 January 2027, 5:00 PM IST (owner 2026-12-31: Friday evening + the full weekend; was Sunday 12 PM, then Saturday).
**Status (30 Dec 2026):** story and stills approved, all 60 scenes drawn, two-voice narration done (7:16), final render made the same day. Next: owner uploads; linked haveli Short still to make.
**Files:** script `topics/haveli_chudail_hi.json`, art kit `anim/src/parts/GaonArt.tsx`, sets/props/timing helpers `anim/src/long/HaveliProps.tsx`, scenes `HaveliScenes.tsx`, `HaveliMoreA.tsx`, `HaveliMoreB.tsx`.
**Length:** 60 scenes, about 1,055 words = about 6.2 min of speech, about 7 min with the silent action beats.
**On hold:** the bat Short `topics/ulta_bhoot_hi.json` (stills approved, no voice yet).

## Kahani ek nazar mein
Gaon mein sab maante hain ki haveli mein chudail hai. Kal subah mukhiya haveli ko eenton se band karwa dega. Dadi apni khoyi hui **chappal** lene Gopu aur Chutki ke saath raat ko andar jaati hain. Haddiyan, bina awaaz udti safed cheez aur band kamre ki saansein milti hain. "Chudail" asal mein safed ullu ki maa aur uske 4 bachche hain. Subah eentein lagne lagti hain, to Dadi **khud chudail ban kar** sabko bhaga deti hain. Raat ko unki chhat par koi **ek chappal pehen kar** chalta hai: episode 2.

- **Open loop 1 (0:00 -> 3:20):** khidki mein kaun hai?
- **Open loop 2 (0:20 -> episode 2):** chappal kahan gayi?
- **Ghadi (0:55 -> 5:20):** kal subah haveli hamesha ke liye band hogi.
- **Baar-baar aane wale mazaak:** chappal, do kutte, Dadi "nahi dari", laalten ki phoonk.

## Characters
| Naam | Kaisa | Art |
|---|---|---|
| Dadi | Bahaduri dikhati hain, sabse pehle darti hain, par bachchon ke liye aage khadi hoti hain | Ready (`Person who="dadi"`) |
| Gopu, 10 | Darpok, bahaane banata hai | Ready |
| Chutki, 7 | Nidar, suraag dhoondhti hai | Ready |
| Maa ullu + 4 bachche | Barn owl: safed dil jaisa chehra, sunehri peeth | NEW rig |
| Mukhiya, mistri, doodhwala, halwai, nai | Chhote role | NEW: `Person` ke naye kapde/baal |
| Do kutte | Hamesha bhaagte hue | NEW, chhota rig |

## Awaaz
- Kahani sunane wala + bachchon ki lines = Algenib. Dadi = Gacrux.
- Gemini ek request mein sirf 2 awaazein leta hai, isliye bachchon ki lines narrator hi bolta hai.
- 2 voice requests: sections 1-4 aur 5-8. `wildlib/long.py` abhi do awaazein nahi leta, pehle ye jodna hai (`voice.py` mein tareeka maujood hai).

## Naye background
Haveli bahar (raat, subah), bada hall + seedhiyan, upar ka kamra, gaon ka kuan/galli (din), Dadi ka ghar andar, chhat. Ready: raat ka aasmaan, chaand, mitti ka ghar, ped, ghaas, saamne ke patte.

## Naye sound
Ullu ki cheekh, bachchon ki khar-khar, eent ki thak-thak, chhap-tap kadam. Ready: phaatak (creak), haddi (crunch), kutte (howl). "Bina awaaz" wali udaan mein music bhi poora band.

## Facts jo kahani mein hain
| Baat | Source |
|---|---|
| Barn owl hoo-hoo nahi karta, lambi cheekh nikaalta hai; purani imaraton mein rehta hai, isse bhoot ki kahaniyan jud gayi | https://allaboutbirds.org/guide/barn_owl , https://nature.discoveryplace.org/blog/a-ghost-with-a-most-unusual-face |
| Lagbhag bina awaaz udaan | https://www.audubon.org/magazine/10-fun-facts-about-barn-owls |
| Chehra awaaz ko kaanon tak bhejta hai; lab mein poore andhere mein sirf sun kar shikaar pakda | https://web.stanford.edu/group/stanfordbirds/text/uessays/uHow_Owls_Hunt.html , https://en.wikipedia.org/wiki/Facial_disc |
| Shikaar poora nigalta hai, haddi aur baal ki goli (pellet) nikaalta hai | https://www.audubon.org/magazine/10-fun-facts-about-barn-owls |
| Bachchon ki khar-khar ("snoring") khaana maangne ki awaaz hai, ghanton chal sakti hai | https://www.ulsterwildlife.org/node/1584 |
| Bachche kabhi-kabhi khaana baant-te hain, pakshiyon mein ye kam dikhta hai | https://barnowltrust.org.uk/barn-owl-facts/owlets-young-barn-owls |
| Bharat mein imaraton mein ghosla, kheton ke chuhe khaata hai | https://india.mongabay.com/2022/01/artificial-nests-for-barn-owls-help-farmers-befriend-these-natural-rodent-killers/ |

"Saal mein kitne chuhe" ka number script mein nahi hai: sources alag-alag number dete hain.

## Upload material
**Titles**
1. Purani Haveli Ki Safed Chudail 😱 Khidki Mein Kaun Tha? (recommended)
2. Haveli Se Raat 12 Baje Cheekh Kyun Aati Hai?
3. Dadi Aur Haveli Ki Chudail | Jaanwar Ke Raaz

**Comment question:** "Chhat par kaun hai: CHOR ya JAANWAR?"

**3 thumbnail prompts (16:9, image AI, Test & compare)**
1. Detailed 2D Indian cartoon, night: a huge pale heart-shaped ghostly face with black eyes in the broken window of an old haveli under a full moon; in front, seen from behind-left with scared faces turned to us, a grandmother in a maroon saree with round glasses holding a lantern, a boy in a teal zigzag sweater with a red scarf, a girl with two hair buns in a mustard frock. Deep blue night, warm lantern light. Text top left: small white "Raat 12 Baje...", big yellow "KAUN HAI?"
2. Same characters inside a dark hall; the lantern lights a floor covered with tiny white bones; a huge white wing shape above them. Text: "Itni HADDIYAN?"
3. The grandmother peeks through a slightly open door; ten glowing eyes in the dark room behind it. Text: "DARWAZA MAT KHOLO!"

Rules for all three: original characters, no blood, never show the owl clearly (it gives the answer away).

**Shorts from this episode:** scenes 1.1-1.4, 4.2-4.4 and 5.1-5.6. Each stops before the reveal.

## Build order
1. Owner OKs the story.
2. Owl rig + haveli sets, then 8 stills (one per section), owner's yes.
3. Two-voice support in `long.py`, then voice (2 requests).
4. Remaining scenes, sounds, full render, check hook/review/thumbnail, `upload.md`.

## Poori script

### 1. Cheekh

| # | Kaun | Awaaz | Tasveer |
|---|---|---|---|
| 1.1 | Kahani | रात के ठीक बारह बजे, इस हवेली से एक चीख आती है। और खिड़की में दिखता है एक सफ़ेद चेहरा, जिसका शरीर दिखता ही नहीं! | Pehla frame: chaand ke saamne tooti haveli, khidki mein bada dil jaisa safed chehra, neeche teen chhote dare hue log laalten ke saath |
| 1.2 | Kahani | पूरा गाँव कहता है, चुड़ैल है। पर आज रात ये तीन लोग अंदर जाने वाले हैं। | Dadi, Gopu, Chutki haveli ke phaatak par, peeth dikhati hui lambi parchhaiyan |
| 1.3 | Kahani | और अंदर जो इन्हें मिलेगा, वो शायद आपके घर के आस-पास भी रहता हो। | Camera khidki ke andar jaata hai, andhere mein do aankhein khulti hain |
| 1.4 | Kahani | पर ये लोग चुड़ैल को पकड़ने नहीं जा रहे। ये जा रहे हैं दादी की चप्पल लेने। | Haveli ke aage ghaas mein padi ek laal chappal, us par spotlight |
| 1.5 | Dadi | हाँ तो? नई चप्पल थी! और मैं डर कर नहीं भागी थी, मैं तो बस तेज़ चल रही थी! | Dadi kamar par haath rakh kar, bachche ek doosre ko dekhte hain |

### 2. Dadi Ki Raat

| # | Kaun | Awaaz | Tasveer |
|---|---|---|---|
| 2.1 | Kahani | इतना तेज़, कि रास्ते में दो कुत्ते भी पीछे छूट गए। | Flashback: Dadi saree pakad kar daudti hui, do kutte peeche haanfte hue |
| 2.2 | Kahani | सुबह तक बात पूरे गाँव में फैल गई। और हर घर में चुड़ैल थोड़ी और बड़ी होती गई। | Subah ka gaon, kuan, log kaan mein baat karte hue |
| 2.3 | Kahani | दूधवाला बोला, दस फ़ुट लंबी थी। हलवाई बोला, पैर उल्टे थे। और नाई बोला, उसने मुझसे कंघी माँगी। | Teen hisson mein teen log, har ek ke sar ke upar alag kalpana wali mazedaar chudail |
| 2.4 | Dadi | चुप रहो सब! मैंने इतनी नींबू-मिर्ची टाँग दी है, कि अब चुड़ैल को भी छींक आएगी! | Darwaze par nimbu-mirchi ki poori maala, Gopu ko chheenk aati hai |
| 2.5 | Kahani | तब मुखिया जी ने फ़ैसला सुनाया। कल सुबह हवेली की हर खिड़की और हर दरवाज़ा ईंटों से बंद कर दिया जाएगा। हमेशा के लिए। | Mukhiya moochhon ke saath, peeche eenton se bhari bailgaadi |
| 2.6 | Kahani | छुटकी ने धीरे से कहा, दादी, फिर तो आपकी चप्पल भी अंदर ही रह जाएगी। दादी ने एक पल सोचा, और लाठी उठा ली। | Chutki Dadi ke kaan mein; Dadi ki aankhein sikudti hain, laathi uthti hai |
| 2.7 | Kahani | पर ये किसी को नहीं पता था, कि उस हवेली में कोई था, जो अगर कल बंद हो जाता, तो कभी बाहर नहीं आ पाता। | Haveli ka andar, andhera, parde ke peeche kai chhoti parchhaiyan hilti hain |

### 3. Haveli Ke Andar

| # | Kaun | Awaaz | Tasveer |
|---|---|---|---|
| 3.1 | Kahani | रात हुई। फाटक खुला, कर्रर्र। गोपू सबसे पीछे था, और फिर भी बोल रहा था, आगे मैं हूँ, डरना मत। | Zang laga phaatak, Gopu Dadi ke pallu ke peeche |
| 3.2 | Kahani | जहाँ चप्पल पड़ी थी, वहाँ अब सिर्फ़ उसका निशान था। चप्पल गायब। | Dhool mein chappal ka nishaan, laalten ki roshni |
| 3.3 | Dadi | हाय राम! चुड़ैल मेरी चप्पल पहन कर घूम रही है! | Dadi ki kalpana: chudail aaine ke saamne ek chappal pehne hue |
| 3.4 | Kahani | अंदर धूल थी, जाले थे, और दीवार पर एक पुराने राजा की तस्वीर, जिसकी आँखें हर तरफ़ पीछा कर रही थीं। | Bada hall, tooti seedhiyan, jhoomar, raja ki tasveer jiski aankhein hilti hain |
| 3.5 | Kahani | गोपू ने तस्वीर को नमस्ते किया। बस, ताकि बाद में कोई दिक्कत न हो। | Gopu haath jodta hai, tasveer se chhipkali nikalti hai |
| 3.6 | Kahani | तभी उसके पैर के नीचे कुछ टूटा। कड़क! | Pair ke close-up mein safed tukde |
| 3.7 | Kahani | दादी ने लालटेन नीचे की। पूरे फ़र्श पर हड्डियाँ थीं। दर्जनों छोटी-छोटी, सफ़ेद हड्डियाँ। | Laalten ki roshni ka gola, farsh par nanhi haddiyan aur chhoti khopdiyan (darawna par saaf, koi khoon nahi) |
| 3.8 | Kahani | गोपू बोला, भागो! पर छुटकी ने एक हड्डी उठा कर देखी, और बोली, ये इंसान की नहीं है। ये तो मेरी उँगली से भी छोटी है। | Chutki haddi ko laalten ke aage dekhti hai, uski aankhein chamakti hain |
| 3.9 | Kahani | तो पहला सुराग ये था। हवेली में जो भी रहता है, वो कुछ बहुत छोटा खाता है, और हड्डियाँ यहीं छोड़ जाता है। | Kaagaz par suraag 1: haddi ka chitra |

### 4. Bina Awaaz

| # | Kaun | Awaaz | Tasveer |
|---|---|---|---|
| 4.1 | Kahani | वो सीढ़ियों तक पहुँचे ही थे, कि हवा एकदम रुक गई। | Teeno seedhi ke paas, dhool hawa mein ruki hui |
| 4.2 | Kahani | और तब उनके सिर के ठीक ऊपर से कुछ निकला। बड़ा। सफ़ेद। और बिल्कुल बिना आवाज़ के। | Bade safed pankhon ki jhalak poore frame ko paar karti hai, koi sound nahi |
| 4.3 | Kahani | सोचो, इतनी बड़ी चीज़ उड़े, और पंख की एक फड़फड़ाहट भी न सुनाई दे। | Dheemi gati, safed pankh laalten ki roshni mein, sab awaazein band |
| 4.4 | Kahani | अगले ही पल, फू! लालटेन बुझ गई। | Poora andhera, sirf teen jodi aankhein |
| 4.5 | Dadi | उसी ने बुझाई है! मैंने उसकी ठंडी फूँक अपने गाल पर महसूस की! | Andhere mein Dadi ka chashma chamakta hai |
| 4.6 | Kahani | छुटकी ने अँधेरे में हाथ फेरा, और उसकी उँगलियों में कुछ आया। नरम, सफ़ेद, और हल्का। एक पंख। | Chaand ki kiran mein Chutki ki hatheli par pankh |
| 4.7 | Kahani | गोपू बोला, अच्छा, मतलब उड़ने वाली चुड़ैल। अब तो घर चलें? | Gopu ulti disha mein chalne lagta hai, Dadi uska muffler pakad leti hain |
| 4.8 | Kahani | और ठीक तभी, ऊपर के कमरे से वही चीख आई। | Seedhi ke upar band darwaza, awaaz ki leharein, tasveer tedhi ho jaati hai |

### 5. Band Kamra

| # | Kaun | Awaaz | Tasveer |
|---|---|---|---|
| 5.1 | Kahani | सीढ़ियों के ऊपर एक ही कमरा था। दरवाज़ा बंद, और दरवाज़े के नीचे से आ रही थी, साँसों की आवाज़। | Darwaze ke neeche se neeli roshni, teeno kaan lagate hain |
| 5.2 | Kahani | खर्र, खर्र। एक नहीं, जैसे कई लोग एक साथ सो रहे हों। | Kaan ka close-up, awaaz ki leharein ek ke baad ek |
| 5.3 | Kahani | छुटकी ने कान लगा कर गिना। एक, दो, तीन, चार, पाँच। चुड़ैल अकेली नहीं थी। | Chutki ungliyon par ginti hai, Gopu ka chehra har ginti par safed hota jaata hai |
| 5.4 | Dadi | बच्चों, मेरे पीछे आ जाओ। चुड़ैल हो या उसका पूरा खानदान, आज मेरी चप्पल वापस करनी पड़ेगी! | Dadi laathi uthakar aage, peeche se roshni, hero jaisa pose |
| 5.5 | Kahani | दादी के हाथ काँप रहे थे, पर वो रुकीं नहीं। तीन, दो, एक। | Kaanpta haath kundi par |
| 5.6 | Kahani | दरवाज़ा खुला। और अंदर से दस चमकती आँखें सीधे उन्हें देख रही थीं। | Andhere mein paanch jodi aankhein; laalten ki roshni dheere andar jaati hai |

### 6. Raaz

| # | Kaun | Awaaz | Tasveer |
|---|---|---|---|
| 6.1 | Kahani | और ये थी हवेली की चुड़ैल। चार रुई जैसे बच्चे, और उनके आगे पंख फैला कर खड़ी उनकी माँ। सफ़ेद उल्लू, यानी बार्न आउल! | Maa barn owl pankh phaila kar, peeche chaar fluffy bachche; garm roshni |
| 6.2 | Dadi | हैं? मेरी चुड़ैल तो मुझसे भी सुंदर निकली! | Dadi chashma saaf karke phir dekhti hain |
| 6.3 | Kahani | अब हर राज़ खुलने लगा। वो चीख? ये उल्लू दूसरे उल्लुओं की तरह हू-हू नहीं करता। ये सच में चीखता है। | Ullu cheekhta hai, bagal mein doosra ullu hoo-hoo karta hua hairaan |
| 6.4 | Kahani | वो सफ़ेद चेहरा? दिल जैसा ये चेहरा एक कटोरे की तरह आवाज़ को पकड़ कर कानों तक पहुँचाता है। घने अँधेरे में भी, ये चूहे को सिर्फ़ सुन कर पकड़ सकता है। | Chehre par awaaz ki leharein kaanon tak jaati hain, ghaas mein chuha |
| 6.5 | Kahani | वो बिना आवाज़ की उड़ान? इसके पंखों के किनारे इतने मुलायम होते हैं, कि हवा कटती है, पर शोर नहीं होता। | Pankh ke mulayam kinaare ka bada close-up |
| 6.6 | Kahani | और वो हड्डियाँ? उल्लू चूहे को पूरा निगल जाता है, और बाद में हड्डी और बाल की एक गोली मुँह से बाहर निकाल देता है। | Mazedaar diagram: chuha andar, gol goli bahar, Gopu ka muh |
| 6.7 | Kahani | गोपू ने धीरे से अपना पैर देखा। जिस पर उसने पैर रखा था, वो उल्टी थी। | Gopu ka chehra hara, ek pair hawa mein |
| 6.8 | Kahani | और वो खर्र-खर्र? वो खर्राटे नहीं थे। भूखे बच्चे ऐसे ही खाना माँगते हैं, घंटों तक। | Chaaron bachche ek saath muh khol kar khar-khar |
| 6.9 | Kahani | और एक बात तो बहुत कम पक्षियों में दिखती है। इनके बच्चे कभी-कभी अपना खाना भाई-बहन को दे देते हैं। गोपू ने तुरंत अपनी मूँगफली जेब में छुपा ली। | Bada bachcha chhote ko chuha deta hai; Chutki Gopu ki taraf haath badhati hai |
| 6.10 | Kahani | बस एक राज़ बचा था। लालटेन किसने बुझाई? छुटकी ने दादी की तरफ़ देखा। दादी छत की तरफ़ देखने लगीं। | Flashback: Dadi zor se cheekhti hain aur unki phoonk se laalten bujhti hai |
| 6.11 | Dadi | अरे, ज़रा सी फूँक निकल गई होगी! उमर हो गई है! | Dadi sharma kar pallu muh par |

### 7. Eentein Aa Gayi

| # | Kaun | Awaaz | Tasveer |
|---|---|---|---|
| 7.1 | Kahani | हँसी अभी रुकी भी नहीं थी, कि बाहर से आवाज़ आई। ठक, ठक, ठक। सुबह हो चुकी थी, और मिस्त्री ईंटें लगा रहा था। | Khidki se subah ki roshni, bahar eentein aur mistri |
| 7.2 | Kahani | नीचे का दरवाज़ा आधा बंद था। अब बारी थी इसी खिड़की की। और माँ उल्लू के पास आने-जाने का यही एक रास्ता था। | Khidki ke bahar seedhi lagti hai, bachche maa se chipakte hain |
| 7.3 | Kahani | छुटकी चिल्लाई, रुको, अंदर बच्चे हैं! पर मुखिया जी बोले, देखा? चुड़ैल अब बच्ची की आवाज़ में बोल रही है। जल्दी करो! | Bahar bheed darti hai, mistri aur tez eentein lagata hai |
| 7.4 | Kahani | तब दादी मुस्कुराईं। उन्होंने बाल खोले, दीवार की सफ़ेद धूल मुँह पर मली, और खिड़की में जा कर खड़ी हो गईं। | Dadi ki khatarnaak muskaan, safed dhool ka baadal |
| 7.5 | Dadi | सुनो गाँव वालों! मैं हूँ हवेली की चुड़ैल! मुझे ये खिड़की खुली चाहिए! नहीं तो आज रात मैं हर घर में आऊँगी, और सबकी चप्पल ले जाऊँगी! | Dadi khidki mein bhoot bankar, peeche maa ullu pankh phailaati hai, dono milkar ek bada bhoot lagte hain |
| 7.6 | Kahani | और ठीक उसी पल, पीछे से उल्लू ने अपनी सबसे ज़ोर की चीख मारी। | Cheekh se bheed ke baal khade, mukhiya ki pagdi udti hai |
| 7.7 | Kahani | मिस्त्री भागा। मुखिया जी भागे। और दो कुत्ते, जो इस बार तैयार थे, सबसे आगे भागे। | Dhool ka baadal, wahi do kutte sabse aage |
| 7.8 | Kahani | उस दिन के बाद किसी ने उस खिड़की को हाथ नहीं लगाया। और गोदाम के चूहे? वो भी धीरे-धीरे कम होने लगे। | Raat, khuli khidki se ullu udta hai, neeche anaaj ka godaam |
| 7.9 | Kahani | गाँव को लगा, ये दादी की शक्ति है। दादी ने भी मना नहीं किया। लड्डू जो आ रहे थे। | Dadi charpai par, laddoo ka pahaad, line mein log |

### 8. Chhat Par Kaun?

| # | Kaun | Awaaz | Tasveer |
|---|---|---|---|
| 8.1 | Kahani | उस रात तीनों छत के नीचे आराम से सो रहे थे। चुड़ैल का राज़ खुल चुका था। पर एक सवाल बाकी था। | Dadi ka ghar, chaandni, teeno so rahe hain |
| 8.2 | Kahani | उल्लू चप्पल नहीं पहनते। तो दादी की चप्पल कौन ले गया? | Khaali jagah: ek chappal charpai ke neeche akeli |
| 8.3 | Kahani | तभी ऊपर छत से आवाज़ आई। छप, टप। छप, टप। जैसे कोई चल रहा हो, सिर्फ़ एक चप्पल पहन कर। | Chhat se dhool girti hai, kadmon ke saath thartharahat |
| 8.4 | Dadi | गोपू! छुटकी! उठो! मेरी चप्पल चल रही है! | Dadi ki aankhein phat jaati hain, chashma ulta |
| 8.5 | Kahani | आपको क्या लगता है, छत पर कौन है? कोई चोर, या कोई जानवर? कमेंट में लिखो। जवाब अगले एपिसोड में! | Chhat par chaand ke saamne ek lambi poonchh wali parchhai, muh mein laal chappal |

---

# Upload pack: haveli_chudail_hi (Hindi LONG video, Dadi + Gopu + Chutki, Episode 1)

| | |
|---|---|
| **Channel** | जानवर के राज़ (@JaanwarKeRaaz) |
| **Schedule** | **Friday 1 Jan 2027, 5:00 PM IST** (Visibility → Schedule) |
| **Video file** | `haveli_chudail_hi.mp4` (7:16, 16:9, 1920x1080) |
| **📍 Location** | **Mandawa, Rajasthan** (purani haveliyon wala shehar) |
| **Category** | Education |
| **Made for kids** | No (family video for everyone; Yes would turn off comments and notifications) |
| **Playlist** | Dadi Aur Raaz Ki Kahaniyan (nayi playlist banao, aage ke episode bhi isi mein) |

## 1. Title (copy the ⭐ one)
1. Purani Haveli Ki Safed Chudail 😱 Khidki Mein Kaun Tha?  ⭐ recommended
2. Haveli Se Raat 12 Baje Cheekh Kyun Aati Hai?
3. Dadi Aur Haveli Ki Chudail | Jaanwar Ke Raaz

## 2. Description
Copy all of it:
```
Raat ke theek 12 baje purani haveli se ek cheekh aati hai, aur khidki mein dikhta hai ek safed chehra. Poora gaon kehta hai chudail hai. Par Dadi, Gopu aur Chutki andar jaate hain, kyunki Dadi ki nayi chappal wahin reh gayi hai! Andar unhe kya milta hai, ye dekh kar aap bhi chaunk jaoge.

0:00 Raat Ki Cheekh
0:33 Dadi Ki Raat
1:19 Haveli Ke Andar
2:24 Bina Awaaz
3:12 Band Kamra
4:02 Asli Raaz
5:22 Eentein Aa Gayi
6:34 Chhat Par Kaun Hai?

Aapko kya lagta hai, Dadi ki chhat par kaun chal raha hai? Chor ya jaanwar? Comment mein bataiye.

#kahani #cartoon #haveli #jaanwarkeraaz
```

## 3. Tags
```
haveli ki chudail, chudail ki kahani, bhootiya haveli, purani haveli, hindi kahani, horror cartoon hindi, dadi ki kahani, cartoon kahani, gaon ki kahani, chudail cartoon, raat ki kahani, rahasya kahani, dadi gopu chutki, jaanwar ke raaz
```

## 4. Thumbnail
Upload `thumbnail.png` (this folder). Neeche 3 aur prompts hain, unse bana ke **Test & compare** mein lagao.

## 5. End screen + cards
- End screen (last 5-20 s): **Subscribe button** + **Video → Best for viewer**. Aakhri 5 second mein sirf chhat wala scene chalta hai, wahi jagah hai.
- Koi card mat lagao: raaz khulne se pehle viewer bahar nahi jaana chahiye.

## 6. Pinned comment
Post this as a comment, then pin it:
```
Dadi ki chhat par kaun hai? CHOR 🥷 ya JAANWAR 🐾? 👇
```

## 7. Thumbnail prompts (image AI, for YouTube "Test & compare")
Upload karte waqt **Experiments** chuno aur 3 thumbnails lagao: `thumbnail.png` + in 3 mein se koi 2.
Kisi bhi thumbnail mein ullu saaf mat dikhana, warna raaz khul jaayega.

**Prompt 1: Khidki ka chehra (hook wala)**
```
YouTube thumbnail, 16:9, detailed 2D Indian cartoon style with thick dark outlines, night scene. In the broken upstairs window of an old ruined Indian haveli glows a huge pale white heart-shaped ghostly face with big hollow black eyes, no mouth and no beak. Full moon behind the haveli. In front, looking up in shock: an Indian grandmother in a maroon and yellow saree with round glasses holding a glowing lantern, a boy in a teal zigzag sweater with a red scarf, and a girl with two hair buns in a mustard frock and blue jacket. Deep blue night with warm lantern light, high contrast, a red circle around the face in the window. Large bold rounded text with a thick black outline at the top left: white line "Raat 12 Baje..." and below it huge yellow "KAUN HAI?". Family-friendly, no blood.
```

**Prompt 2: Haddiyon wala hall**
```
YouTube thumbnail, 16:9, detailed 2D Indian cartoon style with thick dark outlines. Inside a dark blue abandoned haveli hall, a glowing lantern lights a floor covered with tiny white bones. An Indian grandmother in a maroon and yellow saree with round glasses holds the lantern with a shocked face, a boy in a teal zigzag sweater with a red scarf hides behind her, a girl with two hair buns picks up one tiny bone. Above them passes a huge soft white wing shape, its owner not visible. High contrast, warm light against blue darkness. Large bold rounded text with a thick black outline at the top left: white line "Haveli Ke Andar" and below it huge yellow "ITNI HADDIYAN?". Family-friendly, no blood, no gore.
```

**Prompt 3: Dus aankhein**
```
YouTube thumbnail, 16:9, detailed 2D Indian cartoon style with thick dark outlines. On the left, an Indian grandmother in a maroon and yellow saree with round glasses slowly opens an old wooden door, holding a lantern, eyes wide with fear, two scared children behind her. On the right, the room behind the door is pitch black with exactly five pairs of glowing yellow eyes at different heights looking straight at them, bodies not visible. Very high contrast, dark blue and warm orange. Large bold rounded text with a thick black outline at the top left: white line "Dadi, Ruk Jao!" and below it huge yellow "MAT KHOLO!". Family-friendly, no blood.
```

## Sources (facts, not for the description)
- https://allaboutbirds.org/guide/barn_owl
- https://www.audubon.org/magazine/10-fun-facts-about-barn-owls
- https://web.stanford.edu/group/stanfordbirds/text/uessays/uHow_Owls_Hunt.html
- https://www.ulsterwildlife.org/node/1584
- https://barnowltrust.org.uk/barn-owl-facts/owlets-young-barn-owls
- https://india.mongabay.com/2022/01/artificial-nests-for-barn-owls-help-farmers-befriend-these-natural-rodent-killers/
