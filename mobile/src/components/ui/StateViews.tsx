import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { cardShadow, colors, radius, spacing } from "../../theme/tokens";
import { Button } from "./Button";

export function LoadingState({ message = "Loading..." }: { message?: string }) {
  return (
    <View style={styles.card} accessibilityLabel={message}>
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={styles.subtitle}>{message}</Text>
    </View>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.card} accessibilityLabel={title}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{description}</Text>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          style={styles.actionButton}
        />
      ) : null}
    </View>
  );
}

interface ErrorStateProps {
  title: string;
  message: string;
  detail?: string;
  onRetry: () => void;
}

export function ErrorState({
  title,
  message,
  detail,
  onRetry,
}: ErrorStateProps) {
  return (
    <View style={styles.errorCard} accessibilityRole="alert">
      <Text style={styles.errorTitle}>{title}</Text>
      <Text style={styles.errorMessage}>{message}</Text>
      {detail ? <Text style={styles.errorDetail}>{detail}</Text> : null}
      <Button
        label="Try Again"
        onPress={onRetry}
        variant="danger"
        style={styles.retryButton}
        accessibilityLabel={`Retry: ${title}`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    gap: spacing.sm,
    ...cardShadow,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.textPrimary,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  actionButton: {
    marginTop: spacing.sm,
  },
  errorCard: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    gap: spacing.sm,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.danger,
  },
  errorMessage: {
    fontSize: 14,
    color: colors.danger,
    lineHeight: 20,
  },
  errorDetail: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  retryButton: {
    marginTop: spacing.xs,
    alignSelf: "flex-start",
    minHeight: 40,
    paddingVertical: 10,
  },
});
