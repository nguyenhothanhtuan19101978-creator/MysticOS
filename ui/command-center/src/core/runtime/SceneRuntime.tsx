import {
  useNavigation
} from "../navigation/NavigationContext";

import { SceneLoader } from "../navigation/SceneLoader";


export default function SceneRuntime(){

  const {
    currentScene
  } = useNavigation();


  return (

    <SceneLoader
      scene={currentScene}
    />

  );

}