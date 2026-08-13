$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-008.1 ==="
Write-Host "Particle JSX Stabilization"
Write-Host ""


$file =
"src/ui/mystic-space/render3d/energy/MysticRealityEnergyField.tsx"



@'
import {

Points,

PointMaterial,

Point

} from "@react-three/drei";



export function MysticRealityEnergyField(){


const particles = Array.from({

length:120

});



return (


<Points>


{

particles.map((_,index)=>(


<Point

key={index}

position={[

Math.random()*6-3,

Math.random()*4,

Math.random()*6-3

]}

/>


))


}



<PointMaterial

transparent

size={0.05}

/>



</Points>


);


}

'@ | Set-Content $file



Write-Host "[1/3] Particle JSX Fixed"



npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript failed"

}



Write-Host "[2/3] Build"



npm run build


if($LASTEXITCODE -ne 0){

throw "Build failed"

}



Write-Host "[3/3] Architecture"



npx tsx tools/architecture/run.ts


if($LASTEXITCODE -ne 0){

throw "Architecture failed"

}



Write-Host ""
Write-Host "MCK-SPATIAL-RENDER-008.1 COMPLETE"