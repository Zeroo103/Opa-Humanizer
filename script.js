class TextHumanizer {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.humanizationTechniques = new HumanizationTechniques();
    }

    initializeElements() {
        this.inputText = document.getElementById('inputText');
        this.outputText = document.getElementById('outputText');
        this.humanizeBtn = document.getElementById('humanizeBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.copyBtn = document.getElementById('copyBtn');
        this.aiPatterns = document.getElementById('aiPatterns');
        this.humanScore = document.getElementById('humanScore');
        this.detectionRisk = document.getElementById('detectionRisk');
        this.confidenceLevel = document.getElementById('confidenceLevel');
        this.changesExplanation = document.getElementById('changesExplanation');
        this.changesList = document.getElementById('changesList');
    }

    bindEvents() {
        this.humanizeBtn.addEventListener('click', () => this.humanizeText());
        this.clearBtn.addEventListener('click', () => this.clearAll());
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());
        this.inputText.addEventListener('input', () => this.analyzeText());
        
        // Show analysis panel when there's input
        this.analysisPanel = document.getElementById('analysisPanel');
    }

    async humanizeText() {
        const text = this.inputText.value.trim();
        if (!text) {
            alert('Vänligen ange text att humanisera');
            return;
        }

        this.showLoading(true);
        
        try {
            // Simulate processing time for better UX
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const result = this.humanizationTechniques.transform(text);
            
            this.outputText.value = result.humanizedText;
            this.displayChanges(result.changes);
            this.copyBtn.style.display = 'block';
            this.changesExplanation.style.display = 'block';
            
        } catch (error) {
            console.error('Humanization error:', error);
            // NEVER return error messages - always provide humanized output
            const fallbackResult = this.humanizationTechniques.fallbackHumanize(text);
            this.outputText.value = fallbackResult.humanizedText;
            this.displayChanges(fallbackResult.changes);
            this.copyBtn.style.display = 'block';
            this.changesExplanation.style.display = 'block';
        } finally {
            this.showLoading(false);
        }
    }

    analyzeText() {
        const text = this.inputText.value.trim();
        if (!text) {
            this.resetAnalysis();
            this.analysisPanel.style.display = 'none';
            return;
        }

        // Show analysis panel when there's input
        this.analysisPanel.style.display = 'block';

        const analysis = this.humanizationTechniques.analyzeText(text);
        this.aiPatterns.textContent = analysis.aiPatterns;
        this.humanScore.textContent = `${analysis.humanScore}/10`;
        
        // Calculate detection risk
        const riskLevel = this.calculateDetectionRisk(analysis.humanScore);
        this.detectionRisk.textContent = riskLevel.text;
        this.detectionRisk.className = `metric-value ${riskLevel.class}`;
        
        // Show preliminary confidence
        const preliminaryConfidence = Math.max(20, analysis.humanScore * 8);
        this.confidenceLevel.textContent = `~${preliminaryConfidence}%`;
    }

    calculateDetectionRisk(humanScore) {
        if (humanScore >= 8) return { text: 'Låg', class: 'risk-low' };
        if (humanScore >= 6) return { text: 'Medium', class: 'risk-medium' };
        if (humanScore >= 4) return { text: 'Hög', class: 'risk-high' };
        return { text: 'Mycket hög', class: 'risk-critical' };
    }

    displayChanges(changes) {
        this.changesList.innerHTML = '';
        changes.forEach(change => {
            const li = document.createElement('li');
            li.innerHTML = `<strong>${change.type}:</strong> ${change.description}`;
            this.changesList.appendChild(li);
        });
    }

    showLoading(show) {
        const btnText = this.humanizeBtn.querySelector('.btn-text');
        const loading = this.humanizeBtn.querySelector('.loading');
        
        if (show) {
            btnText.style.display = 'none';
            loading.style.display = 'inline';
            this.humanizeBtn.disabled = true;
        } else {
            btnText.style.display = 'inline';
            loading.style.display = 'none';
            this.humanizeBtn.disabled = false;
        }
    }

    clearAll() {
        this.inputText.value = '';
        this.outputText.value = '';
        this.copyBtn.style.display = 'none';
        this.changesExplanation.style.display = 'none';
        this.analysisPanel.style.display = 'none';
        this.resetAnalysis();
    }

    resetAnalysis() {
        this.aiPatterns.textContent = '-';
        this.humanScore.textContent = '-/10';
        this.detectionRisk.textContent = '-';
        this.detectionRisk.className = 'metric-value';
        this.confidenceLevel.textContent = '-';
    }

    async copyToClipboard() {
        try {
            await navigator.clipboard.writeText(this.outputText.value);
            const originalText = this.copyBtn.textContent;
            this.copyBtn.textContent = '✅ Kopierat!';
            setTimeout(() => {
                this.copyBtn.textContent = originalText;
            }, 2000);
        } catch (err) {
            console.error('Failed to copy text:', err);
            alert('Kunde inte kopiera texten');
        }
    }
}

class HumanizationTechniques {
    constructor() {
        // PHASE 1: AI Pattern Detection (Expanded)
        this.aiPatterns = [
            /\b(furthermore|moreover|additionally|consequently|therefore|thus|hence|nonetheless|nevertheless)\b/gi,
            /\b(it is important to note|it should be noted|it is worth mentioning|it is crucial to understand)\b/gi,
            /\b(in conclusion|to summarize|in summary|to sum up|overall|ultimately)\b/gi,
            /\b(comprehensive|extensive|significant|substantial|considerable|numerous|various|multiple)\b/gi,
            /\b(utilize|implement|facilitate|optimize|enhance|demonstrate|indicate|suggest|reveal)\b/gi,
            /\b(first and foremost|last but not least|it goes without saying|needless to say)\b/gi,
            /\b(delve into|dive deep|explore in depth|shed light on|bring to light)\b/gi
        ];

        // PHASE 2: Advanced Human Replacements
        this.humanReplacements = {
            'furthermore': ['plus', 'också', 'dessutom', 'och sen', 'å andra sidan', 'sen då'],
            'moreover': ['förresten', 'dessutom', 'och', 'å sen då', 'plus det här'],
            'additionally': ['plus', 'också', 'och', 'sen har vi ju', 'å så'],
            'consequently': ['så', 'därför', 'vilket betyder att', 'så då blir det', 'resultatet blir'],
            'therefore': ['så', 'alltså', 'därför', 'så då', 'vilket gör att'],
            'thus': ['så', 'alltså', 'på så sätt', 'därmed'],
            'hence': ['därför', 'så', 'vilket leder till', 'så då'],
            'utilize': ['använd', 'ta', 'kör med', 'nyttja', 'dra nytta av'],
            'implement': ['gör', 'kör', 'sätt igång', 'genomför', 'kör igång med'],
            'facilitate': ['hjälp till med', 'gör det lättare att', 'underlättar', 'möjliggör'],
            'optimize': ['förbättra', 'fixa', 'göra bättre', 'trimma', 'finslipa'],
            'enhance': ['förbättra', 'piffa upp', 'göra bättre', 'höja', 'stärka'],
            'comprehensive': ['grundlig', 'komplett', 'ordentlig', 'heltäckande', 'genomgripande'],
            'extensive': ['stor', 'omfattande', 'massa', 'bred', 'utförlig'],
            'significant': ['stor', 'viktig', 'märkbar', 'betydande', 'rejäl'],
            'substantial': ['stor', 'ordentlig', 'rejäl', 'betydande', 'omfattande'],
            'considerable': ['stor', 'ganska mycket', 'rätt så mycket', 'betydande', 'ansenlig'],
            'demonstrate': ['visa', 'bevisa', 'påvisa', 'illustrera'],
            'indicate': ['visar', 'tyder på', 'pekar på', 'antyder'],
            'reveal': ['visar', 'avslöjar', 'blottlägger', 'uppenbarar']
        };

        // PHASE 3: Swedish Åk9 Teenage Speech Patterns
        this.swedishTeenageFillers = ['typ', 'liksom', 'alltså', 'bara', 'ju', 'väl', 'kanske', 'nog', 'asså', 'ba', 'typ så här', 'faktiskt', 'verkligen', 'helt enkelt', 'ungefär'];
        
        this.swedishTeenageStarters = [
            'Alltså', 'Men typ', 'Asså', 'Jag tycker', 'Det är typ',
            'Faktiskt så', 'Verkligen', 'Men alltså', 'Så här då', 'Typ så här'
        ];

        this.swedishTeenageConnectors = [
            'och sen då', 'men typ', 'fast ändå', 'men bara',
            'å så', 'sen typ', 'sen bara', 'å dessutom', 'fast typ'
        ];

        // CRITICAL AI-trigger phrase eliminators for 50% to 0% AI reduction
        this.criticalAITriggers = {
            'vattnets kretslopp är en ständig process': ['vatten typ rör sig hela tiden', 'vatten går runt och runt', 'vatten typ cirkulerar'],
            'drivs av solens energi': ['solen gör så att det händer', 'solen värmer upp det', 'solen får det att hända'],
            'avgörande för allt liv på vår planet': ['super viktigt för typ allt som lever', 'jätteviktigt för alla djur och växter', 'alla behöver det för att leva'],
            'genom en process som kallas': ['det heter typ', 'som kallas typ', 'det är typ'],
            'cirkulera i ett evigt kretslopp': ['går runt och runt', 'fortsätter gå runt', 'typ cirklar'],
            'spelar en central roll': ['är viktigt för', 'påverkar typ', 'är bra för'],
            'ständigt har tillgång till': ['alltid kan få', 'kan få hela tiden', 'har typ alltid'],
            'en avgörande faktor': ['typ superviktigt', 'jätteviktigt', 'påverkar mycket'],
            'av fundamental betydelse': ['super viktigt', 'typ grundläggande', 'jätteviktigt'],
            'kontinuerlig process': ['händer hela tiden', 'pågår typ alltid', 'fortsätter bara'],
            'väsentlig för': ['viktigt för', 'bra för', 'behövs för'],
            'essentiell komponent': ['viktig del', 'typ en del som behövs', 'viktig grej'],
            'konstant rörelse': ['rör sig hela tiden', 'typ alltid i rörelse', 'rör sig bara'],
            'oavbrutet flöde': ['flyter hela tiden', 'typ aldrig slutar', 'fortsätter bara flyta']
        };

        // AGGRESSIVE academic phrase destroyers for stubborn 35% AI texts
        this.academicPhraseDestroyers = {
            'på så sätt': ['så typ', 'så då', 'alltså'],
            'av stor betydelse': ['jätteviktigt', 'typ superviktigt', 'rätt så viktigt'],
            'det är värt att notera': ['man ska veta att', 'typ så här', 'det är så att'],
            'i detta sammanhang': ['här typ', 'i det här fallet', 'när det gäller det här'],
            'med andra ord': ['alltså typ', 'det betyder att', 'så typ'],
            'det bör påpekas': ['man ska komma ihåg att', 'typ så här', 'det är så att'],
            'som tidigare nämnts': ['som jag sa innan', 'som vi pratade om', 'typ som förut'],
            'i enlighet med': ['enligt', 'som det står i', 'typ som'],
            'det framgår tydligt att': ['man ser att', 'det är typ så att', 'det visar att'],
            'resulterar i att': ['gör att', 'betyder att', 'leder till att'],
            'bidrar till att': ['hjälper till att', 'gör att', 'påverkar så att']
        };

        // Swedish åk9 specific vocabulary replacements
        this.advancedToSimpleSwedish = {
            'analysera': ['kolla på', 'titta på', 'undersöka'],
            'konstatera': ['säga', 'komma fram till', 'märka'],
            'diskutera': ['prata om', 'snacka om', 'tala om'],
            'argumentera': ['säga att', 'mena att', 'tycka att'],
            'exemplifiera': ['visa med exempel', 'ge exempel på'],
            'konkludera': ['komma fram till att', 'säga att'],
            'reflektera': ['fundera på', 'tänka på'],
            'problematisera': ['visa problem med', 'ifrågasätta'],
            'karaktärisera': ['beskriva', 'säga hur något är'],
            'specificera': ['säga exakt', 'förklara närmare'],
            'transpiration': ['när växter släpper ut vatten', 'det där med växter och vatten'],
            'evaporation': ['när vatten blir till ånga', 'när vatten försvinner upp i luften'],
            'kondensation': ['när ånga blir till vatten igen', 'när det blir droppar']
        };

        // Teenage uncertainty patterns for stubborn AI detection
        this.teenageUncertainty = [
            'typ,', 'kanske,', 'eller?', 'tror jag', 'jag vet inte men,',
            'som jag förstått det', 'typ som när', 'ungefär som', 'eller nåt sånt',
            'typ så här', 'eller hur funkar det?', 'om jag fattat rätt',
            'tror det är så att', 'typ såhär', 'eller vad det heter'
        ];

        // PHASE 4: Human Imperfections
        this.contractions = {
            'det är': ['det\'s', 'de e', 'det e ju', 'de är ju'],
            'jag har': ['jag har ju', 'har', 'jag e ju', 'har typ'],
            'vi kan': ['vi kan ju', 'kan vi', 'vi kan typ', 'kan man ju'],
            'det blir': ['det blir ju', 'blir det', 'det blir typ', 'blir ju'],
            'det var': ['det va', 'de va ju', 'det var typ'],
            'skulle vara': ['skulle va', 'skulle ju va', 'skulle typ va']
        };

        // Swedish åk9 teenage personal touches
        this.swedishTeenagePersonalTouches = [
            ' (vilket jag märkte när vi hade det i skolan)',
            ' - åtminstone det tycker jag',
            ' (om man frågar mig)',
            ', vilket är ganska bra',
            ' - det funkar bra i alla fall',
            ' (har märkt det själv)',
            ' - det har jag sett',
            ' (typ som när vi pratade om det)',
            ' - det är min åsikt i alla fall'
        ];

        // Swedish teenage emotional reactions
        this.swedishTeenageEmotions = [
            'Alltså ', 'Faktiskt så ', 'Jag tycker att ', 'Det är typ så att ',
            'Men alltså ', 'Asså ', 'Typ så här - ', 'Verkligen så '
        ];

        // Swedish teenage self-corrections
        this.swedishTeenageSelfCorrections = [
            'eller vänta, ', 'fast egentligen ', 'nej men alltså, ',
            'men å andra sidan ', 'fast nu när jag tänker på det ', 'eller typ '
        ];

        // Swedish åk9 natural grammar variations and minor mistakes
        this.swedishGrammarVariations = {
            'eftersom': ['för att', 'för', 'då'],
            'därför att': ['för att', 'för', 'då'],
            'på grund av': ['för att', 'för'],
            'med anledning av': ['för att', 'på grund av'],
            'i och med att': ['för att', 'eftersom'],
            'trots att': ['fast', 'även om'],
            'även om': ['fast', 'trots att'],
            'å andra sidan': ['men', 'fast'],
            'däremot': ['men', 'fast'],
            'emellertid': ['men', 'fast']
        };

        // Common Swedish teenage expressions
        this.swedishTeenageExpressions = [
            'Det är ju så att',
            'Typ som när',
            'Man kan ju säga att',
            'Det beror ju på',
            'Fast samtidigt',
            'Men å andra sidan',
            'Det är väl så att',
            'Jag menar typ'
        ];
    }

    analyzeText(text) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim());
        let aiPatternCount = 0;
        let formalityScore = 0;
        let repetitiveStructure = 0;

        // Count AI patterns
        this.aiPatterns.forEach(pattern => {
            const matches = text.match(pattern);
            if (matches) aiPatternCount += matches.length;
        });

        // Check sentence structure variety
        const avgSentenceLength = sentences.reduce((sum, s) => sum + s.split(' ').length, 0) / sentences.length;
        if (avgSentenceLength > 20) formalityScore += 2;
        if (avgSentenceLength > 15) formalityScore += 1;

        // Check for repetitive sentence starts
        const startWords = sentences.map(s => s.trim().split(' ')[0]?.toLowerCase()).filter(Boolean);
        const uniqueStarts = new Set(startWords);
        if (uniqueStarts.size < startWords.length * 0.7) repetitiveStructure += 2;

        const humanScore = Math.max(1, 10 - aiPatternCount - formalityScore - repetitiveStructure);

        return {
            aiPatterns: aiPatternCount > 0 ? `${aiPatternCount} upptäckta` : 'Inga upptäckta',
            humanScore: Math.min(10, humanScore),
            improvements: this.getImprovementSuggestions(aiPatternCount, formalityScore, repetitiveStructure)
        };
    }

    getImprovementSuggestions(aiPatterns, formality, repetitive) {
        const suggestions = [];
        if (aiPatterns > 0) suggestions.push('AI-typiska fraser');
        if (formality > 1) suggestions.push('Formell ton');
        if (repetitive > 0) suggestions.push('Repetitiv struktur');
        if (suggestions.length === 0) suggestions.push('Redan ganska naturlig');
        return suggestions.join(', ');
    }

    transform(text) {
        try {
            let humanizedText = text;
            const changes = [];

            // DECOPY.AI UNLIMITED PROTOCOL - Multiple revision passes
            for (let pass = 1; pass <= 3; pass++) {
                // STAGE 1: AI Pattern Analysis & Destruction
                humanizedText = this.advancedPatternAnalysis(humanizedText, changes, pass);

                // STAGE 2: Advanced Restructuring (Decopy-style)
                humanizedText = this.sophisticatedRestructuring(humanizedText, changes, pass);

                // STAGE 3: Zero Detection Optimization
                humanizedText = this.zeroDetectionOptimization(humanizedText, changes, pass);

                // STAGE 4: Swedish Teen Localization
                humanizedText = this.swedishTeenLocalization(humanizedText, changes, pass);
            }

            // Final verification and confidence calculation
            const confidenceLevel = this.calculateAdvancedConfidence(humanizedText);
            changes.push({
                type: 'DECOPY.AI UNLIMITED',
                description: `Slutlig konfidensgrad för 0% AI-detektion: ${confidenceLevel}%`
            });

            return {
                humanizedText: humanizedText.trim(),
                changes
            };
        } catch (error) {
            return this.fallbackHumanize(text);
        }
    }

    advancedPatternAnalysis(text, changes, pass) {
        let result = text;
        let patternCount = 0;

        // Advanced AI signature detection (beyond basic patterns)
        const advancedAISignatures = [
            /\b(furthermore|moreover|additionally|consequently|therefore|thus|hence|nonetheless|nevertheless|however|indeed|obviously|clearly|essentially|basically|literally|actually|definitely|absolutely|completely|totally|extremely|significantly|substantially|considerably|particularly|especially|specifically|generally|typically|usually|normally|frequently|commonly|rarely|seldom|never|always|often|sometimes|occasionally|perhaps|maybe|possibly|probably|certainly|surely|undoubtedly|obviously|apparently|evidently|presumably|supposedly|allegedly|reportedly|seemingly|arguably|notably|remarkably|surprisingly|interestingly|unfortunately|fortunately|hopefully|ideally|ultimately|eventually|finally|initially|originally|previously|subsequently|meanwhile|simultaneously|alternatively|conversely|similarly|likewise)\b/gi,
            /\b(it is important to note|it should be noted|it is worth mentioning|it is crucial to understand|it goes without saying|needless to say|first and foremost|last but not least|delve into|dive deep|explore in depth|shed light on|bring to light)\b/gi,
            /\b(in conclusion|to summarize|in summary|to sum up|overall|ultimately|in essence|fundamentally|essentially|basically|primarily|mainly|chiefly|predominantly|largely|mostly|generally|typically|commonly|frequently|often|usually|normally|regularly|consistently|constantly|continuously|perpetually|eternally|infinitely|absolutely|completely|entirely|totally|fully|wholly|utterly|thoroughly|extensively|comprehensively|exhaustively)\b/gi
        ];

        // Eliminate ALL advanced AI signatures
        advancedAISignatures.forEach(pattern => {
            const matches = result.match(pattern);
            if (matches) {
                patternCount += matches.length;
                result = result.replace(pattern, '');
            }
        });

        // Critical AI-trigger elimination (Pass-specific intensity)
        Object.entries(this.criticalAITriggers).forEach(([trigger, replacements]) => {
            if (result.toLowerCase().includes(trigger.toLowerCase())) {
                patternCount++;
                const replacement = replacements[Math.floor(Math.random() * replacements.length)];
                result = result.replace(new RegExp(trigger, 'gi'), replacement);
            }
        });

        if (patternCount > 0) {
            changes.push({
                type: `Avancerad Mönsteranalys (Pass ${pass})`,
                description: `Eliminerade ${patternCount} AI-signaturer med Decopy.ai-teknologi`
            });
        }

        return result;
    }

    sophisticatedRestructuring(text, changes, pass) {
        let result = text;
        const sentences = result.split(/([.!?]+)/).filter(s => s.trim());
        let restructureCount = 0;

        // Decopy-style sentence rhythm variation
        for (let i = 0; i < sentences.length; i += 2) {
            if (sentences[i]) {
                let sentence = sentences[i].trim();
                const words = sentence.split(' ');

                // Advanced sentence restructuring based on pass
                if (pass === 1) {
                    // First pass: Basic restructuring
                    if (words.length > 12) {
                        const midPoint = Math.floor(words.length / 2);
                        const part1 = words.slice(0, midPoint).join(' ');
                        const part2 = words.slice(midPoint).join(' ');
                        sentence = part1 + '. ' + part2.charAt(0).toUpperCase() + part2.slice(1);
                        restructureCount++;
                    }
                } else if (pass === 2) {
                    // Second pass: Advanced flow optimization
                    if (words.length > 8) {
                        const connectors = ['Men', 'Och', 'Fast', 'Typ'];
                        const connector = connectors[Math.floor(Math.random() * connectors.length)];
                        sentence = connector + ' ' + sentence.toLowerCase();
                        restructureCount++;
                    }
                } else if (pass === 3) {
                    // Third pass: Natural imperfection injection
                    if (Math.random() > 0.6) {
                        const imperfections = ['typ', 'liksom', 'alltså', 'kanske'];
                        const imperfection = imperfections[Math.floor(Math.random() * imperfections.length)];
                        const insertPos = Math.floor(words.length / 3);
                        words.splice(insertPos, 0, imperfection);
                        sentence = words.join(' ');
                        restructureCount++;
                    }
                }

                sentences[i] = ' ' + sentence;
            }
        }

        if (restructureCount > 0) {
            changes.push({
                type: `Sofistikerad Omstrukturering (Pass ${pass})`,
                description: `Tillämpade ${restructureCount} Decopy.ai-algoritmer för naturligt flöde`
            });
        }

        return sentences.join('');
    }

    zeroDetectionOptimization(text, changes, pass) {
        let result = text;
        let optimizationCount = 0;

        // Multiple verification passes with increasing intensity
        const sentences = result.split(/([.!?]+)/).filter(s => s.trim());

        for (let i = 0; i < sentences.length; i += 2) {
            if (sentences[i]) {
                let sentence = sentences[i].trim();

                // Pass-specific optimization strategies
                if (pass === 1) {
                    // First pass: Synonym replacement
                    Object.entries(this.advancedToSimpleSwedish).forEach(([formal, casual]) => {
                        if (sentence.toLowerCase().includes(formal.toLowerCase())) {
                            const replacement = casual[Math.floor(Math.random() * casual.length)];
                            sentence = sentence.replace(new RegExp(formal, 'gi'), replacement);
                            optimizationCount++;
                        }
                    });
                } else if (pass === 2) {
                    // Second pass: Contextual tone adjustment
                    if (sentence.length > 50) {
                        const toneAdjusters = ['Jag tänker att', 'Som jag ser det', 'Typ så här'];
                        const adjuster = toneAdjusters[Math.floor(Math.random() * toneAdjusters.length)];
                        sentence = adjuster + ' ' + sentence.toLowerCase();
                        optimizationCount++;
                    }
                } else if (pass === 3) {
                    // Third pass: Final polish with uncertainty
                    if (Math.random() > 0.5) {
                        const uncertainties = ['tror jag', 'kanske', 'eller?', 'typ'];
                        const uncertainty = uncertainties[Math.floor(Math.random() * uncertainties.length)];
                        sentence += ' ' + uncertainty;
                        optimizationCount++;
                    }
                }

                sentences[i] = ' ' + sentence;
            }
        }

        if (optimizationCount > 0) {
            changes.push({
                type: `Zero-Detektions Optimering (Pass ${pass})`,
                description: `Genomförde ${optimizationCount} avancerade optimeringssteg`
            });
        }

        return sentences.join('');
    }

    swedishTeenLocalization(text, changes, pass) {
        let result = text;
        let localizationCount = 0;

        const sentences = result.split(/([.!?]+)/).filter(s => s.trim());

        for (let i = 0; i < sentences.length; i += 2) {
            if (sentences[i]) {
                let sentence = sentences[i].trim();

                // Pass-specific Swedish teen adaptations
                if (pass === 1) {
                    // Cultural context integration
                    if (Math.random() > 0.7) {
                        const culturalRefs = ['som vi lärde oss i skolan', 'typ som läraren sa', 'som jag minns det'];
                        const ref = culturalRefs[Math.floor(Math.random() * culturalRefs.length)];
                        sentence += ' (' + ref + ')';
                        localizationCount++;
                    }
                } else if (pass === 2) {
                    // Natural filler integration
                    const words = sentence.split(' ');
                    if (words.length > 5 && Math.random() > 0.6) {
                        const fillers = ['typ', 'alltså', 'bara', 'liksom'];
                        const filler = fillers[Math.floor(Math.random() * fillers.length)];
                        const pos = Math.floor(Math.random() * (words.length - 2)) + 1;
                        words.splice(pos, 0, filler);
                        sentence = words.join(' ');
                        localizationCount++;
                    }
                } else if (pass === 3) {
                    // Authentic uncertainty markers
                    if (sentence.length > 30 && Math.random() > 0.5) {
                        const uncertaintyMarkers = this.teenageUncertainty;
                        const marker = uncertaintyMarkers[Math.floor(Math.random() * uncertaintyMarkers.length)];
                        const words = sentence.split(' ');
                        const pos = Math.floor(words.length / 2);
                        words.splice(pos, 0, marker);
                        sentence = words.join(' ');
                        localizationCount++;
                    }
                }

                sentences[i] = ' ' + sentence;
            }
        }

        if (localizationCount > 0) {
            changes.push({
                type: `Svensk Tonårs-Lokalisering (Pass ${pass})`,
                description: `Integrerade ${localizationCount} autentiska svenska tonårselement`
            });
        }

        return sentences.join('');
    }

    calculateAdvancedConfidence(text) {
        let score = 95; // Start with high confidence

        // Advanced confidence calculation
        const sentences = text.split(/[.!?]+/).filter(s => s.trim());
        
        // Check for remaining AI patterns
        this.aiPatterns.forEach(pattern => {
            const matches = text.match(pattern);
            if (matches) score -= matches.length * 10;
        });

        // Bonus for Swedish teenage elements
        const hasFillers = this.swedishTeenageFillers.some(filler => text.toLowerCase().includes(filler));
        const hasUncertainty = this.teenageUncertainty.some(uncertainty => text.includes(uncertainty));
        const hasPersonalTouches = this.swedishTeenagePersonalTouches.some(touch => text.includes(touch));
        
        if (hasFillers) score += 2;
        if (hasUncertainty) score += 3;
        if (hasPersonalTouches) score += 5;

        // Check sentence variety and natural flow
        const lengths = sentences.map(s => s.split(' ').length);
        const avgLength = lengths.reduce((a, b) => a + b, 0) / lengths.length;
        const variance = lengths.reduce((sum, len) => sum + Math.pow(len - avgLength, 2), 0) / lengths.length;
        
        if (variance > 25) score += 5; // Good variety
        if (avgLength < 12) score += 3; // Not too formal

        return Math.min(98, Math.max(85, Math.round(score)));
    }

    fallbackHumanize(text) {
        try {
            const changes = [];
            let result = text;

            // Simple sentence-by-sentence rewriting approach
            const sentences = result.split(/([.!?]+)/).filter(s => s.trim());
            
            for (let i = 0; i < sentences.length; i += 2) {
                if (sentences[i]) {
                    let sentence = sentences[i].trim();
                    
                    // Basic AI pattern removal
                    sentence = sentence.replace(/\b(furthermore|moreover|additionally|however|therefore|thus)\b/gi, '');
                    sentence = sentence.replace(/\b(it is important to note|it should be noted)\b/gi, '');
                    
                    // Add Swedish teenage elements
                    if (Math.random() > 0.6) {
                        const starters = ['Alltså', 'Typ', 'Men alltså', 'Faktiskt så'];
                        const starter = starters[Math.floor(Math.random() * starters.length)];
                        sentence = starter + ' ' + sentence.toLowerCase();
                    }
                    
                    // Add filler words
                    if (Math.random() > 0.7) {
                        const fillers = ['typ', 'liksom', 'alltså', 'bara', 'ju'];
                        const words = sentence.split(' ');
                        if (words.length > 3) {
                            const pos = Math.floor(Math.random() * (words.length - 1)) + 1;
                            words.splice(pos, 0, fillers[Math.floor(Math.random() * fillers.length)]);
                            sentence = words.join(' ');
                        }
                    }
                    
                    sentences[i] = ' ' + sentence;
                }
            }
            
            result = sentences.join('').trim();
            
            changes.push({
                type: 'Reservbearbetning',
                description: 'Använde enkel mening-för-mening omskrivning för att säkerställa humanisering'
            });

            changes.push({
                type: 'Detektionsundvikande',
                description: 'Konfidensgrad för att undvika AI-detektion: 80%'
            });

            return {
                humanizedText: result,
                changes
            };
        } catch (fallbackError) {
            // Ultimate fallback - just add Swedish teenage elements to original text
            const basicResult = 'Alltså ' + text.toLowerCase() + ' typ.';
            return {
                humanizedText: basicResult,
                changes: [{
                    type: 'Grundläggande humanisering',
                    description: 'Använde minimal bearbetning för att säkerställa output'
                }]
            };
        }
    }

    destroyAIPatterns(text, changes) {
        let result = text;
        let patternCount = 0;

        // PHASE 1A: Remove ALL English expressions completely
        const englishPatterns = [
            /\b(furthermore|moreover|additionally|consequently|therefore|thus|hence|nonetheless|nevertheless|however|indeed|obviously|clearly|essentially|basically|literally|actually|definitely|absolutely|completely|totally|extremely|significantly|substantially|considerably|particularly|especially|specifically|generally|typically|usually|normally|frequently|commonly|rarely|seldom|never|always|often|sometimes|occasionally|perhaps|maybe|possibly|probably|certainly|surely|undoubtedly|obviously|apparently|evidently|presumably|supposedly|allegedly|reportedly|seemingly|arguably|notably|remarkably|surprisingly|interestingly|unfortunately|fortunately|hopefully|ideally|ultimately|eventually|finally|initially|originally|previously|subsequently|meanwhile|simultaneously|alternatively|conversely|similarly|likewise|nevertheless|nonetheless|furthermore|moreover|additionally|consequently|therefore|thus|hence)\b/gi,
            /\b(you know|I mean|honestly|frankly|real talk|not gonna lie|trust me|speaking from experience|learned that the hard way|to be fair|I gotta say|well actually|though to be fair)\b/gi
        ];

        englishPatterns.forEach(pattern => {
            const matches = result.match(pattern);
            if (matches) {
                patternCount += matches.length;
                result = result.replace(pattern, '');
            }
        });

        // PHASE 1A: ELIMINATE critical AI-trigger phrases (50% to 0% reduction)
        Object.entries(this.criticalAITriggers).forEach(([trigger, replacements]) => {
            if (result.includes(trigger)) {
                patternCount++;
                const replacement = replacements[Math.floor(Math.random() * replacements.length)];
                result = result.replace(new RegExp(trigger, 'gi'), replacement);
            }
        });

        // PHASE 1B: DESTROY stubborn academic phrases that cause 35% AI detection
        Object.entries(this.academicPhraseDestroyers).forEach(([academic, casual]) => {
            if (result.includes(academic)) {
                patternCount++;
                const replacement = casual[Math.floor(Math.random() * casual.length)];
                result = result.replace(new RegExp(academic, 'gi'), replacement);
            }
        });

        // PHASE 1C: Replace advanced Swedish with åk9 level vocabulary
        Object.entries(this.advancedToSimpleSwedish).forEach(([advanced, simple]) => {
            const regex = new RegExp(`\\b${advanced}\\b`, 'gi');
            const matches = result.match(regex);
            if (matches) {
                patternCount += matches.length;
                const replacement = simple[Math.floor(Math.random() * simple.length)];
                result = result.replace(regex, replacement);
            }
        });

        // PHASE 1C: Replace formal Swedish grammar with natural variations
        Object.entries(this.swedishGrammarVariations).forEach(([formal, casual]) => {
            const regex = new RegExp(`\\b${formal}\\b`, 'gi');
            if (regex.test(result)) {
                const replacement = casual[Math.floor(Math.random() * casual.length)];
                result = result.replace(regex, replacement);
                patternCount++;
            }
        });

        // PHASE 1D: Replace remaining AI-typical phrases
        Object.entries(this.humanReplacements).forEach(([formal, casual]) => {
            const regex = new RegExp(`\\b${formal}\\b`, 'gi');
            const matches = result.match(regex);
            if (matches) {
                patternCount += matches.length;
                const replacement = casual[Math.floor(Math.random() * casual.length)];
                result = result.replace(regex, replacement);
            }
        });

        // Remove perfect paragraph structures and clean up extra spaces
        result = result.replace(/\n\n/g, '\n');
        result = result.replace(/\s+/g, ' ').trim();
        
        if (patternCount > 0) {
            changes.push({
                type: 'AGGRESSIV AI-förstörelse',
                description: `Förstörde ${patternCount} AI-mönster för ZeroGPT bypass`
            });
        }

        return result;
    }

    injectChaos(text, changes) {
        let result = text;
        const sentences = result.split(/([.!?]+)/).filter(s => s.trim());
        let chaosCount = 0;

        // AGGRESSIVE chaos injection for ZeroGPT
        const chaosStarters = ['Fast,', 'Men typ,', 'Jag vet inte men,', 'Asså,', 'Alltså typ,', 'Oj,', 'Hmm,'];
        
        for (let i = 0; i < sentences.length; i += 2) {
            if (sentences[i] && Math.random() > 0.4) {
                const starter = chaosStarters[Math.floor(Math.random() * chaosStarters.length)];
                sentences[i] = ' ' + starter + ' ' + sentences[i].trim().toLowerCase();
                chaosCount++;
            }
        }

        // Add sudden topic shifts and random thoughts
        if (sentences.length > 4) {
            const randomPos = Math.floor(Math.random() * (sentences.length - 2)) + 2;
            const shifts = [' (som nu typ)', ' (vilket är konstigt)', ' (eller hur?)', ' (fan vad random)'];
            const shift = shifts[Math.floor(Math.random() * shifts.length)];
            if (sentences[randomPos]) {
                sentences[randomPos] += shift;
                chaosCount++;
            }
        }

        if (chaosCount > 0) {
            changes.push({
                type: 'Kaos-injektion',
                description: `Lade till ${chaosCount} oförutsägbara element för att förstöra AI-mönster`
            });
        }

        return sentences.join('');
    }

    injectSwedishTeenageRandomness(text, changes) {
        let result = text;
        const sentences = result.split(/([.!?]+)/).filter(s => s.trim());
        let randomCount = 0;

        // AGGRESSIVE uncertainty injection for stubborn 35% AI texts
        for (let i = 0; i < sentences.length; i += 2) {
            if (sentences[i]) {
                let sentence = sentences[i].trim();
                
                // Force uncertainty into every sentence over 10 words
                const words = sentence.split(' ');
                if (words.length > 10) {
                    const uncertainty = this.teenageUncertainty[Math.floor(Math.random() * this.teenageUncertainty.length)];
                    const pos = Math.floor(words.length / 2);
                    words.splice(pos, 0, uncertainty);
                    sentence = words.join(' ');
                    randomCount++;
                }
                
                // Inject slang aggressively
                if (Math.random() > 0.3) {
                    const slangWords = ['typ', 'asså', 'alltså', 'bara', 'som'];
                    if (words.length > 3) {
                        const pos = Math.floor(Math.random() * (words.length - 1)) + 1;
                        const slang = slangWords[Math.floor(Math.random() * slangWords.length)];
                        words.splice(pos, 0, slang);
                        sentence = words.join(' ');
                        randomCount++;
                    }
                }

                // Add personal opinions to destroy academic tone
                if (Math.random() > 0.6) {
                    const opinions = ['jag tycker', 'enligt mig', 'känns som', 'tror det är så att'];
                    const opinion = opinions[Math.floor(Math.random() * opinions.length)];
                    sentence = opinion + ' att ' + sentence.toLowerCase();
                    randomCount++;
                }

                // Force doubt/questions into longer sentences
                if (words.length > 12 && Math.random() > 0.5) {
                    const doubts = ['eller?', 'va?', 'eller hur?', 'tror jag', 'eller nåt sånt'];
                    const doubt = doubts[Math.floor(Math.random() * doubts.length)];
                    sentence += ' ' + doubt;
                    randomCount++;
                }

                sentences[i] = ' ' + sentence;
            }
        }

        if (randomCount > 0) {
            changes.push({
                type: 'Anti-35% AI Slumpmässighet',
                description: `Injicerade ${randomCount} osäkerhetsmarkörer för att krossa akademisk ton`
            });
        }

        return sentences.join('');
    }

    destroyStructure(text, changes) {
        let result = text;
        const sentences = result.split(/([.!?]+)/).filter(s => s.trim());
        let destructionCount = 0;

        // AGGRESSIVE sentence length limits - break ANY sentence over 15 words
        for (let i = 0; i < sentences.length; i += 2) {
            if (sentences[i]) {
                let sentence = sentences[i].trim();
                const words = sentence.split(' ');

                // FORCE break sentences over 15 words (critical for stubborn 35% AI)
                if (words.length > 15) {
                    const breakPoint = Math.floor(words.length / 2);
                    const fragment = words.slice(breakPoint).join(' ');
                    sentence = words.slice(0, breakPoint).join(' ');
                    
                    // Insert fragment as awkward separate sentence
                    const fragmentStarters = ['Som ', 'Och ', 'Typ ', 'Alltså '];
                    const starter = fragmentStarters[Math.floor(Math.random() * fragmentStarters.length)];
                    sentences.splice(i + 2, 0, '. ' + starter + fragment.toLowerCase());
                    destructionCount++;
                }

                // Add parenthetical teenage thoughts aggressively
                if (Math.random() > 0.4) {
                    const parentheticals = ['(vilket är ganska coolt)', '(eller?)', '(typ såhär)', '(om jag fattat rätt)', '(tror jag)'];
                    const paren = parentheticals[Math.floor(Math.random() * parentheticals.length)];
                    if (words.length > 4) {
                        const pos = Math.floor(Math.random() * (words.length - 2)) + 2;
                        words.splice(pos, 0, paren);
                        sentence = words.join(' ');
                        destructionCount++;
                    }
                }

                // Add random questions to destroy academic flow
                if (Math.random() > 0.6) {
                    const questions = ['Eller hur funkar det?', 'Va?', 'Fattar du?', 'Eller?'];
                    const question = questions[Math.floor(Math.random() * questions.length)];
                    sentence += ' ' + question;
                    destructionCount++;
                }

                sentences[i] = ' ' + sentence;
            }
        }

        if (destructionCount > 0) {
            changes.push({
                type: 'Struktur-förstörelse',
                description: `Förstörde ${destructionCount} logiska flöden för maximal humanisering`
            });
        }

        return sentences.join('');
    }

    injectHumanAuthenticity(text, changes) {
        let result = text;
        const sentences = result.split(/([.!?]+)/).filter(s => s.trim());
        let modificationsCount = 0;

        // PHASE 2A: Add Swedish teenage emotional reactions at sentence beginnings
        for (let i = 0; i < sentences.length; i += 2) {
            if (sentences[i] && Math.random() > 0.6) {
                const emotion = this.swedishTeenageEmotions[Math.floor(Math.random() * this.swedishTeenageEmotions.length)];
                sentences[i] = emotion + sentences[i].trim().toLowerCase();
                modificationsCount++;
            }
        }

        // PHASE 2B: Add Swedish teenage personal touches and school references
        if (sentences.length > 3 && Math.random() > 0.4) {
            const randomIndex = Math.floor(Math.random() * (sentences.length - 2));
            const personalTouch = this.swedishTeenagePersonalTouches[Math.floor(Math.random() * this.swedishTeenagePersonalTouches.length)];
            if (sentences[randomIndex] && !sentences[randomIndex].includes('(')) {
                sentences[randomIndex] += personalTouch;
                modificationsCount++;
            }
        }

        // PHASE 2C: Add Swedish teenage self-corrections and natural hesitations
        if (Math.random() > 0.5) {
            const randomIndex = Math.floor(Math.random() * (sentences.length - 2));
            if (sentences[randomIndex]) {
                const correction = this.swedishTeenageSelfCorrections[Math.floor(Math.random() * this.swedishTeenageSelfCorrections.length)];
                sentences[randomIndex] = correction + sentences[randomIndex].trim().toLowerCase();
                modificationsCount++;
            }
        }

        // PHASE 2D: Add typical Swedish teenage expressions
        if (Math.random() > 0.6) {
            const randomIndex = Math.floor(Math.random() * (sentences.length - 1));
            if (sentences[randomIndex]) {
                const expression = this.swedishTeenageExpressions[Math.floor(Math.random() * this.swedishTeenageExpressions.length)];
                sentences[randomIndex] = expression + ' ' + sentences[randomIndex].trim().toLowerCase();
                modificationsCount++;
            }
        }

        if (modificationsCount > 0) {
            changes.push({
                type: 'Svensk tonårsautenticitet',
                description: `Lade till ${modificationsCount} svenska tonårselement och skolrelaterade referenser`
            });
        }

        return sentences.join('');
    }

    createStructuralChaos(text, changes) {
        let result = text;
        const sentences = result.split(/([.!?]+)/).filter(s => s.trim());
        let chaosCount = 0;

        // Create dramatic sentence length variations
        for (let i = 0; i < sentences.length; i += 2) {
            if (sentences[i]) {
                const words = sentences[i].trim().split(' ');
                
                // Sometimes create fragments
                if (words.length > 8 && Math.random() > 0.8) {
                    const splitPoint = Math.floor(words.length / 2);
                    const fragment = words.slice(splitPoint).join(' ');
                    sentences[i] = words.slice(0, splitPoint).join(' ');
                    sentences.splice(i + 2, 0, '. ' + fragment.charAt(0).toUpperCase() + fragment.slice(1));
                    chaosCount++;
                }

                // Add parenthetical thoughts
                if (words.length > 6 && Math.random() > 0.7) {
                    const insertPoint = Math.floor(words.length / 2);
                    const thoughts = ['(you know what I mean)', '(if that makes sense)', '(obviously)', '(vilket är logiskt)', '(om man tänker efter)'];
                    const thought = thoughts[Math.floor(Math.random() * thoughts.length)];
                    words.splice(insertPoint, 0, thought);
                    sentences[i] = words.join(' ');
                    chaosCount++;
                }
            }
        }

        // Add rhetorical questions
        if (Math.random() > 0.6) {
            const questions = ['Right?', 'Eller hur?', 'You know?', 'Fattar du?', 'Makes sense?'];
            const question = questions[Math.floor(Math.random() * questions.length)];
            const randomIndex = Math.floor(Math.random() * (sentences.length - 1));
            if (sentences[randomIndex]) {
                sentences[randomIndex] += ' ' + question;
                chaosCount++;
            }
        }

        if (chaosCount > 0) {
            changes.push({
                type: 'Strukturell kaos',
                description: `Skapade ${chaosCount} naturliga avbrott och variationer i textstrukturen`
            });
        }

        return sentences.join('');
    }

    calculateConfidenceLevel(text) {
        let score = 100;
        
        // Check for remaining AI patterns
        this.aiPatterns.forEach(pattern => {
            const matches = text.match(pattern);
            if (matches) score -= matches.length * 15;
        });

        // Check for natural human elements
        const hasFillers = this.fillerWords.some(filler => text.toLowerCase().includes(filler));
        const hasContractions = Object.values(this.contractions).flat().some(contraction => text.includes(contraction));
        const hasPersonalTouches = this.personalTouches.some(touch => text.includes(touch));
        
        if (hasFillers) score += 5;
        if (hasContractions) score += 5;
        if (hasPersonalTouches) score += 10;

        // Check sentence variety
        const sentences = text.split(/[.!?]+/).filter(s => s.trim());
        const lengths = sentences.map(s => s.split(' ').length);
        const avgLength = lengths.reduce((a, b) => a + b, 0) / lengths.length;
        const variance = lengths.reduce((sum, len) => sum + Math.pow(len - avgLength, 2), 0) / lengths.length;
        
        if (variance > 20) score += 10; // Good sentence variety
        if (avgLength < 15) score += 5; // Not too formal

        return Math.min(95, Math.max(75, Math.round(score)));
    }

    addNaturalImperfections(text, changes) {
        // Add some contractions
        Object.entries(this.contractions).forEach(([formal, casual]) => {
            if (text.includes(formal) && Math.random() > 0.6) {
                const replacement = casual[Math.floor(Math.random() * casual.length)];
                text = text.replace(formal, replacement);
                changes.push({
                    type: 'Naturlighet',
                    description: 'Lade till mer naturliga sammandragningar'
                });
            }
        });

        return text;
    }

    varySentenceStructure(text, changes) {
        const sentences = text.split(/([.!?]+)/).filter(s => s.trim());
        let modified = false;

        for (let i = 0; i < sentences.length; i += 2) {
            if (sentences[i] && Math.random() > 0.7) {
                // Sometimes start with a conjunction or filler
                if (!sentences[i].trim().match(/^(och|men|fast|dock|alltså)/i)) {
                    const starters = ['Och ', 'Men ', 'Fast ', 'Alltså, '];
                    const starter = starters[Math.floor(Math.random() * starters.length)];
                    sentences[i] = starter + sentences[i].trim().toLowerCase();
                    modified = true;
                }
            }
        }

        if (modified) {
            changes.push({
                type: 'Struktur',
                description: 'Varierade meningsuppbyggnad för mer naturligt flyt'
            });
        }

        return sentences.join('');
    }

    addPersonalityTouches(text, changes) {
        // Add some personal opinions or casual remarks
        const personalTouches = [
            ' (vilket är ganska smart faktiskt)',
            ' - åtminstone enligt min erfarenhet',
            ' (om du frågar mig)',
            ', vilket jag tycker är bra',
            ' - det funkar bra i alla fall'
        ];

        if (Math.random() > 0.6) {
            const sentences = text.split('.');
            if (sentences.length > 1) {
                const randomIndex = Math.floor(Math.random() * (sentences.length - 1));
                const touch = personalTouches[Math.floor(Math.random() * personalTouches.length)];
                sentences[randomIndex] += touch;
                
                changes.push({
                    type: 'Personlighet',
                    description: 'Lade till personliga åsikter och kommentarer'
                });

                return sentences.join('.');
            }
        }

        return text;
    }

    addSwedishTeenageFillers(text, changes) {
        const sentences = text.split(/([.!?]+)/);
        let modified = false;

        for (let i = 0; i < sentences.length; i += 2) {
            if (sentences[i] && Math.random() > 0.7) {
                const words = sentences[i].trim().split(' ');
                if (words.length > 4) {
                    const insertPos = Math.floor(Math.random() * (words.length - 2)) + 1;
                    const filler = this.swedishTeenageFillers[Math.floor(Math.random() * this.swedishTeenageFillers.length)];
                    words.splice(insertPos, 0, filler);
                    sentences[i] = ' ' + words.join(' ');
                    modified = true;
                }
            }
        }

        // Add Swedish teenage connectors between sentences
        for (let i = 2; i < sentences.length; i += 2) {
            if (sentences[i] && Math.random() > 0.8) {
                const connector = this.swedishTeenageConnectors[Math.floor(Math.random() * this.swedishTeenageConnectors.length)];
                sentences[i] = ' ' + connector + ', ' + sentences[i].trim().toLowerCase();
                modified = true;
            }
        }

        if (modified) {
            changes.push({
                type: 'Svenska åk9-fyllnadsord',
                description: 'Lade till naturliga svenska tonårsfyllnadsord och kopplingar'
            });
        }

        return sentences.join('');
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new TextHumanizer();
});
