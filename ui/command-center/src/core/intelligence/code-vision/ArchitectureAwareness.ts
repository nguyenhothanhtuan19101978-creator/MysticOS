import {

ArchitectureAnalyzer

}
from "./ArchitectureAnalyzer";


import {

MysticOSArchitectureRules

}
from "./MysticOSArchitectureRules";



export function createArchitectureAwareness(){



const analyzer =
new ArchitectureAnalyzer();



MysticOSArchitectureRules.forEach(

rule=>

analyzer.registerRule(rule)

);



return analyzer;


}