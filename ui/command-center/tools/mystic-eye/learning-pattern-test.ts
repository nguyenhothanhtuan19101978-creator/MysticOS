/**
 * Mystic Eye Learning Pattern Test
 *
 * MXA-EYE-002.A.3
 */


import {
 LessonMemoryStore
}
from "./learning/storage/LessonMemoryStore";


import {
 LearningPatternAnalyzer
}
from "./learning/analyzer/LearningPatternAnalyzer";



const lessons =

new LessonMemoryStore()
.load();



const result =

new LearningPatternAnalyzer()
.analyze(
    lessons
);



console.log(
"📊 Mystic Eye Learning Pattern"
);



console.log(

JSON.stringify(
result,
null,
2
)

);
