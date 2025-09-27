import * as Linking from "expo-linking"; 
import { Platform } from "react-native"; 
import { LocationCoords } from "../types/spacex"; 
import { logger } from "../utils/errorBoundary"; 
export class MapsService { 
 static async openDirections(destination: LocationCoords, label?: string): Promise<void> { 
  try { 
   const { latitude, longitude } = destination; 
   const labelParam = label ? encodeURIComponent(label) : "Destination"; 
   let url: string; 
   if (Platform.OS === "ios") { 
    url = `maps://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=d`; 
   } else { 
    url = `google.navigation:q=${latitude},${longitude}`; 
   } 
   const canOpen = await Linking.canOpenURL(url); 
   if (canOpen) 
    { 
     await Linking.openURL(url); 
     logger.info("Opened directions to", destination); 
    } else { 
     // Fallback to web-based maps 
    const fallbackUrl = `https://maps.google.com/maps?daddr=${latitude},${longitude}&amp;ll=`; 
    await Linking.openURL(fallbackUrl); 
    logger.info("Opened fallback directions to", destination); 
   } 
  } catch (error) { 
   logger.error("Error opening directions:", error); throw error; 
  } 
 } 
}
