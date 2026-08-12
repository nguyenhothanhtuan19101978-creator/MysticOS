Write-Host "MCK-UI-FIX-002.2 Temple Composition Deduplication"


$file="src/ui/temple/MysticTemple.tsx"


$content = Get-Content $file -Raw


$content = $content.Replace(
@'
<MysticOSSpatialComposition

                                                    composition={

                                                        MYSTICOS_CORE_COMPOSITION

                                                    }

                                                >


                                                    <MysticOSPresenceAura

                                                        aura={

                                                            aura

                                                        }

                                                    >


                                                        <MysticOSPresence />


                                                    </MysticOSPresenceAura>


                                                </MysticOSSpatialComposition>
'@,
@'
<MysticOSPresenceAura

                                                    aura={

                                                        aura

                                                    }

                                                >

                                                    <MysticOSPresence />

                                                </MysticOSPresenceAura>
'@
)


$content = $content.Replace(
'import {
MysticOSSpatialComposition
}
from "./space/MysticOSSpatialComposition";',
''
)


$content = $content.Replace(
'import {
MYSTICOS_CORE_COMPOSITION
}
from "./state/MysticOSSpatialComposition";',
''
)


Set-Content $file $content


Write-Host "DONE"