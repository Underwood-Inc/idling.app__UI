const noopBridge = {
    resolveInitialStation: (local) => local,
    resolveInitialVolume: (local) => local,
    resolveInitialNowPlaying: () => null,
    shouldPersistVolumeLocally: () => true,
    onStationChanged: () => { },
    onNowPlayingChanged: () => { },
    onVolumeChanged: () => { },
};
let activeBridge = noopBridge;
export function setRadioPersistenceBridge(bridge) {
    activeBridge = bridge ?? noopBridge;
}
export function getRadioPersistenceBridge() {
    return activeBridge;
}
