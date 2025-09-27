import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Launch } from "../types/spacex";

interface LaunchCardProps {
  launch: Launch;
  onPress: (launch: Launch) => void;
}

export const LaunchCard: React.FC<LaunchCardProps> = React.memo(
  ({ launch, onPress }) => {
    const formatDate = (dateString: string) => {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    };

    const getStatusColor = (launch: Launch) => {
      if (launch.upcoming) return "#FF9500";
      if (launch.success === true) return "#34C759";
      if (launch.success === false) return "#FF3B30";
      return "#8E8E93";
    };

    const getStatusText = (launch: Launch) => {
      if (launch.upcoming) return "Upcoming";
      if (launch.success === true) return "Success";
      if (launch.success === false) return "Failed";
      return "Unknown";
    };

    return (
      <TouchableOpacity
        style={styles.container}
        onPress={() => onPress(launch)}
      >
        <View style={styles.imageContainer}>
          {launch.links.patch.small ? (
            <Image
              source={{ uri: launch.links.patch.small }}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.placeholderImage}>
              <Text style={styles.placeholderText}></Text>
            </View>
          )}
        </View>
        <View style={styles.content}>
          <Text style={styles.name} numberOfLines={2}>
            {launch.name}
          </Text>
          <Text style={styles.date}>{formatDate(launch.date_utc)}</Text>
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: getStatusColor(launch) },
              ]}
            />
            <Text style={styles.statusText}>{getStatusText(launch)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }
);

LaunchCard.displayName = "LaunchCard";

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    width: 60,
    height: 60,
    marginRight: 16,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholderImage: {
    width: "100%",
    height: "100%",
    backgroundColor: "#F2F2F7",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    fontSize: 24,
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: "#8E8E93",
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#8E8E93",
  },
});