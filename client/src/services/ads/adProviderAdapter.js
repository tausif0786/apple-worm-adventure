let activeAdListener = null;

export function subscribeToAdPlayer(listener) {
  activeAdListener = listener;
  return () => {
    if (activeAdListener === listener) {
      activeAdListener = null;
    }
  };
}

export function runAdapterRewardedAd({
  placement,
  opportunityId,
  verificationNonce,
}) {
  return new Promise((resolve) => {
    const adEventId = `EVT_${placement}_${Date.now()}_${verificationNonce || Math.random().toString(36).slice(2, 8)}`;

    if (activeAdListener) {
      activeAdListener({
        open: true,
        placement,
        opportunityId,
        adEventId,
        durationSeconds: 3,
        onComplete: () =>
          resolve({
            completed: true,
            adEventId,
            adProvider: "VELoopAdAdapter",
          }),
        onCloseEarly: () =>
          resolve({
            completed: false,
            adEventId,
            adProvider: "VELoopAdAdapter",
          }),
      });
      return;
    }

    setTimeout(() => {
      resolve({
        completed: true,
        adEventId,
        adProvider: "VELoopAdAdapter",
      });
    }, 1500);
  });
}
