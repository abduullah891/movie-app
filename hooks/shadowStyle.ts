import { Platform } from "react-native";

const shadowStyle = Platform.select({
  ios: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  android: {
    elevation: 5,
  },
  web: {
    boxShadow: "0px 2px 3.84px rgba(0,0,0,0.25)", // ✅ pakai boxShadow
  },
});

export default shadowStyle;
