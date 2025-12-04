"use client";

import Info from "./info";
import Participants from "./participants";
import Toolbar from "./toolbar";
import React, {
    useCallback,
    useMemo,
    useState,
    useEffect,
    useRef,
} from "react";
import { nanoid } from "nanoid";
import {
    CanvasState,
    CanvasMode,
    Camera,
    Color,
    LayerType,
    Point,
    Side,
    XYWH,
    Layer,
} from "@/types/canvas";
import { CursorsPresence } from "./cursors-presence";
import {
    colorToCss,
    connectionIdToColor,
    findIntersectingLayersWithRectangle,
    penPointsToPathLayer,
    pointerEventToCanvasPoint,
    resizeBounds,
} from "@/lib/utils";
import { LayerPreview } from "./layer-preview";
import { SelectionBox } from "./selection-box";
import { SelectionTools } from "./selection-tools";
import { Path } from "./path";
import { useDisableScrollBounce } from "@/hooks/use-disable-scroll-bounce";
import { ResetCamera } from "./reset-camera";

import { toPng } from "html-to-image";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

const MAX_LAYERS = 100;
const SELECTION_NET_THRESHOLD = 5;
const MOVE_OFFSET = 5;

interface CanvasProps {
    boardId: Id<"boards">;
}

export const Canvas = ({ boardId }: CanvasProps) => {
    const layerIds = useQuery(api.notes.get, { boardId });
    const insertLayerMutation = useMutation(api.notes.insertLayer);
    const updateLayerMutation = useMutation(api.notes.updateLayer);
    const deleteLayerMutation = useMutation(api.notes.deleteLayer);
    const deleteLayersMutation = useMutation(api.notes.deleteLayers);

    // Local state for temporary interactions
    const [canvasState, setCanvasState] = useState<CanvasState>({
        mode: CanvasMode.None,
    });
    const [camera, setCamera] = useState<Camera>({ x: 0, y: 0 });
    const [lastUsedColor, setLastUsedColor] = useState<Color>({
        r: 255,
        g: 255,
        b: 255,
    });
    const [pencilDraft, setPencilDraft] = useState<number[][] | null>(null);
    const [selection, setSelection] = useState<string[]>([]);

    // History management (simplified for now, ideally needs a robust undo/redo system)
    const [history, setHistory] = useState<any[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);

    useDisableScrollBounce();

    const resetCamera = useCallback(() => {
        setCamera({ x: 0, y: 0 });
    }, []);

    const insertLayer = useCallback(
        (
            layerType:
                | LayerType.Ellipse
                | LayerType.Rectangle
                | LayerType.Text
                | LayerType.Note,
            position: Point
        ) => {
            if (!layerIds || layerIds.length >= MAX_LAYERS) {
                return;
            }

            const layer = {
                type: layerType,
                x: position.x,
                y: position.y,
                height: 100,
                width: 100,
                fill: lastUsedColor,
            };

            insertLayerMutation({
                boardId,
                layerData: JSON.stringify(layer),
            });

            setCanvasState({ mode: CanvasMode.None });
        },
        [layerIds, boardId, insertLayerMutation, lastUsedColor]
    );

    const translateSelectedLayers = useCallback(
        (point: Point) => {
            if (canvasState.mode !== CanvasMode.Translating) {
                return;
            }

            const offset = {
                x: point.x - canvasState.current.x,
                y: point.y - canvasState.current.y,
            };

            selection.forEach((id) => {
                const note = layerIds?.find((l) => l._id === id);
                if (note && note.layerData) {
                    try {
                        const layer = JSON.parse(note.layerData);
                        const updatedLayer = {
                            ...layer,
                            x: layer.x + offset.x,
                            y: layer.y + offset.y,
                        };
                        updateLayerMutation({
                            id: note._id,
                            layerData: JSON.stringify(updatedLayer),
                        });
                    } catch (e) {
                        console.error("Failed to update layer", e);
                    }
                }
            });
            
            setCanvasState({ mode: CanvasMode.Translating, current: point });
        },
        [canvasState, selection, layerIds, updateLayerMutation]
    );

    const unSelectLayers = useCallback(() => {
        if (selection.length > 0) {
            setSelection([]);
        }
    }, [selection]);

    const updateSelectionNet = useCallback(
        (current: Point, origin: Point) => {
            setCanvasState({ mode: CanvasMode.SelectionNet, origin, current });

            const layersMap = new Map<string, Layer>();
            layerIds?.forEach((note) => {
                if (note.layerData) {
                    try {
                        const layer = JSON.parse(note.layerData);
                        layersMap.set(note._id, layer);
                    } catch (e) {
                        console.error("Failed to parse layer data", e);
                    }
                }
            });

            const ids = findIntersectingLayersWithRectangle(
                layerIds?.map(l => l._id) || [],
                layersMap,
                origin,
                current
            );

            setSelection(ids);
        },
        [layerIds]
    );

    const startMultiSelection = useCallback((current: Point, origin: Point) => {
        if (
            Math.abs(current.x - origin.x) + Math.abs(current.y - origin.y) >
            SELECTION_NET_THRESHOLD
        ) {
            setCanvasState({ mode: CanvasMode.SelectionNet, origin, current });
        }
    }, []);

    const continueDrawing = useCallback(
        (point: Point, e: React.PointerEvent) => {
            if (
                canvasState.mode !== CanvasMode.Pencil ||
                e.buttons != 1 ||
                pencilDraft == null
            ) {
                return;
            }

            setPencilDraft(
                pencilDraft.length === 1 &&
                pencilDraft[0][0] === point.x &&
                pencilDraft[0][1] === point.y
                    ? pencilDraft
                    : [...pencilDraft, [point.x, point.y, e.pressure]]
            );
        },
        [canvasState.mode, pencilDraft]
    );

    const insertPath = useCallback(() => {
        if (
            pencilDraft == null ||
            pencilDraft.length < 2 ||
            (layerIds && layerIds.length >= MAX_LAYERS)
        ) {
            setPencilDraft(null);
            return;
        }

        const layer = penPointsToPathLayer(pencilDraft, lastUsedColor);
        
        insertLayerMutation({
            boardId,
            layerData: JSON.stringify(layer),
        });

        setPencilDraft(null);
        setCanvasState({ mode: CanvasMode.Pencil });
    }, [pencilDraft, layerIds, insertLayerMutation, boardId, lastUsedColor]);

    const startDrawing = useCallback(
        (point: Point, pressure: number) => {
            setPencilDraft([[point.x, point.y, pressure]]);
        },
        []
    );

    const resizeSelectedLayer = useCallback(
        (point: Point) => {
            if (canvasState.mode !== CanvasMode.Resizing) {
                return;
            }

            const bounds = resizeBounds(
                canvasState.initialBounds,
                canvasState.corner,
                point
            );

            if (selection.length > 0) {
                const note = layerIds?.find((l) => l._id === selection[0]);
                if (note && note.layerData) {
                    try {
                        const layer = JSON.parse(note.layerData);
                        const updatedLayer = { ...layer, ...bounds };
                        updateLayerMutation({
                            id: note._id,
                            layerData: JSON.stringify(updatedLayer),
                        });
                    } catch (e) {
                         console.error("Failed to resize layer", e);
                    }
                }
            }
        },
        [canvasState, selection, layerIds, updateLayerMutation]
    );

    const onResizeHandlePointerDown = useCallback(
        (corner: Side, initialBounds: XYWH) => {
            setCanvasState({
                mode: CanvasMode.Resizing,
                initialBounds,
                corner,
            });
        },
        []
    );

    const onWheel = useCallback((e: React.WheelEvent) => {
        setCamera((camera) => {
            return {
                x: camera.x - e.deltaX,
                y: camera.y - e.deltaY,
            };
        });
    }, []);

    const onPointerMove = useCallback(
        (e: React.PointerEvent) => {
            e.preventDefault();
            const current = pointerEventToCanvasPoint(e, camera);

            if (canvasState.mode === CanvasMode.Pressing) {
                startMultiSelection(current, canvasState.origin);
            } else if (canvasState.mode === CanvasMode.SelectionNet) {
                updateSelectionNet(current, canvasState.origin);
            } else if (canvasState.mode === CanvasMode.Translating) {
                translateSelectedLayers(current);
            } else if (canvasState.mode === CanvasMode.Resizing) {
                resizeSelectedLayer(current);
            } else if (canvasState.mode === CanvasMode.Pencil) {
                continueDrawing(current, e);
            }
        },
        [
            camera,
            canvasState,
            continueDrawing,
            resizeSelectedLayer,
            startMultiSelection,
            translateSelectedLayers,
            updateSelectionNet,
        ]
    );

    const onPointerLeave = useCallback(() => {
        // setMyPresence({ cursor: null });
    }, []);

    const onPointerDown = useCallback(
        (e: React.PointerEvent) => {
            if (canvasState.mode === CanvasMode.Inserting) {
                return;
            }

            const point = pointerEventToCanvasPoint(e, camera);

            if (canvasState.mode === CanvasMode.Pencil) {
                startDrawing(point, e.pressure);
                return;
            }

            setCanvasState({ mode: CanvasMode.Pressing, origin: point });
        },
        [camera, canvasState.mode, startDrawing]
    );

    const onPointerUp = useCallback(
        (e: React.PointerEvent) => {
            const point = pointerEventToCanvasPoint(e, camera);

            if (
                canvasState.mode === CanvasMode.None ||
                canvasState.mode === CanvasMode.Pressing
            ) {
                unSelectLayers();
                setCanvasState({ mode: CanvasMode.None });
            } else if (canvasState.mode === CanvasMode.Pencil) {
                insertPath();
            } else if (canvasState.mode === CanvasMode.Inserting) {
                insertLayer(canvasState.layerType, point);
            } else {
                setCanvasState({ mode: CanvasMode.None });
            }
        },
        [
            camera,
            canvasState,
            insertLayer,
            insertPath,
            unSelectLayers,
        ]
    );

    const onLayerPointerDown = useCallback(
        (e: React.PointerEvent, layerId: string) => {
            if (
                canvasState.mode === CanvasMode.Pencil ||
                canvasState.mode === CanvasMode.Inserting
            ) {
                return;
            }

            e.stopPropagation();

            const point = pointerEventToCanvasPoint(e, camera);

            if (!selection.includes(layerId)) {
                setSelection([layerId]);
            }

            setCanvasState({ mode: CanvasMode.Translating, current: point });
        },
        [camera, canvasState.mode, selection]
    );

    const duplicateLayers = useCallback(() => {
        if (!layerIds || layerIds.length + selection.length > MAX_LAYERS) {
            return;
        }

        selection.forEach((id) => {
            const note = layerIds.find((l) => l._id === id);
            if (note && note.layerData) {
                try {
                    const layer = JSON.parse(note.layerData);
                    const newLayer = {
                        ...layer,
                        x: layer.x + 10,
                        y: layer.y + 10,
                    };
                    insertLayerMutation({
                        boardId,
                        layerData: JSON.stringify(newLayer),
                    });
                } catch (e) {
                    console.error("Failed to parse layer data for duplication", e);
                }
            }
        });
    }, [layerIds, selection, insertLayerMutation, boardId]);

    const svgRef = useRef<SVGSVGElement | null>(null);
    const data = useQuery(api.boards.getById, { boardId });

    const exportAsPng = () => {
        if (svgRef.current) {
            const bbox = svgRef.current.getBBox();
            const svgClone = svgRef.current.cloneNode(true) as SVGSVGElement;

            svgClone.setAttribute("width", bbox.width.toString());
            svgClone.setAttribute("height", bbox.height.toString());
            svgClone.setAttribute(
                "viewBox",
                `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`
            );

            document.body.appendChild(svgClone);

            toPng(svgClone as unknown as HTMLElement)
                .then((dataUrl) => {
                    const link = document.createElement("a");
                    link.href = dataUrl;
                    link.download = `${data?.title || "download"}.png`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    document.body.removeChild(svgClone);
                })
                .catch((error) => {
                    console.error("Error exporting SVG to PNG", error);
                    document.body.removeChild(svgClone);
                });
        }
    };

    // Keyboard shortcuts
    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            let offset: Point = { x: 0, y: 0 };
            switch (e.key) {
                case "d": {
                    if (e.ctrlKey && canvasState.mode === CanvasMode.None) {
                        duplicateLayers();
                    }
                    break;
                }
                case "z": {
                    if (e.ctrlKey || e.metaKey) {
                        if (e.shiftKey) {
                            // history.redo();
                        } else {
                            // history.undo();
                        }
                        break;
                    }
                }
                case "ArrowUp":
                    offset = { x: 0, y: -MOVE_OFFSET };
                    // moveSelectedLayers(offset);
                    break;
                case "ArrowDown":
                    offset = { x: 0, y: MOVE_OFFSET };
                    // moveSelectedLayers(offset);
                    break;
                case "ArrowLeft":
                    offset = { x: -MOVE_OFFSET, y: 0 };
                    // moveSelectedLayers(offset);
                    break;
                case "ArrowRight":
                    offset = { x: MOVE_OFFSET, y: 0 };
                    // moveSelectedLayers(offset);
                    break;
                case "Delete":
                case "Backspace":
                    // deleteSelectedLayers();
                    if (selection.length > 0) {
                        deleteLayersMutation({ ids: selection as Id<"notes">[] });
                        setSelection([]);
                    }
                    break;
                default:
                    break;
            }
        }

        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [canvasState.mode, duplicateLayers, selection, deleteLayersMutation]);

    if (!layerIds) {
        return <div>Loading...</div>;
    }

    return (
        <main className="h-full w-full relative bg-neutral-100 touch-none">
            <Info boardId={boardId} />
            <Participants />
            <Toolbar
                canvasState={canvasState}
                setCanvasState={setCanvasState}
                canUndo={false} // Placeholder
                canRedo={false} // Placeholder
                undo={() => {}} // Placeholder
                redo={() => {}} // Placeholder
            />
            {camera.x != 0 && camera.y != 0 && (
                <ResetCamera resetCamera={resetCamera} />
            )}
            <SelectionTools
                onDuplicate={duplicateLayers}
                camera={camera}
                setLastUsedColor={setLastUsedColor}
                lastUsedColor={lastUsedColor}
            />
            <svg
                ref={svgRef}
                className="h-[100vh] w-[100vw]"
                onWheel={onWheel}
                onPointerMove={onPointerMove}
                onPointerLeave={onPointerLeave}
                onPointerUp={onPointerUp}
                onPointerDown={onPointerDown}
            >
                <g
                    style={{
                        transform: `translate(${camera.x}px, ${camera.y}px)`,
                    }}
                >
                    {layerIds.map((note) => {
                        let layer: Layer | null = null;
                        if (note.layerData) {
                            try {
                                layer = JSON.parse(note.layerData);
                            } catch (e) {
                                console.error("Failed to parse layer data", e);
                            }
                        }
                        if (!layer) return null;

                        return (
                            <LayerPreview
                                key={note._id}
                                id={note._id}
                                onLayerPointerDown={onLayerPointerDown}
                                selectionColor={
                                    selection.includes(note._id) ? "#3b82f6" : undefined
                                }
                                layer={layer}
                            />
                        );
                    })}
                    <SelectionBox
                        onResizeHandlePointerDown={onResizeHandlePointerDown}
                    />
                    {canvasState.mode === CanvasMode.SelectionNet &&
                        canvasState.current && (
                            <rect
                                className="fill-blue-500/5 stroke-blue-500 stroke-1"
                                x={Math.min(
                                    canvasState.origin.x,
                                    canvasState.current.x
                                )}
                                y={Math.min(
                                    canvasState.origin.y,
                                    canvasState.current.y
                                )}
                                width={Math.abs(
                                    canvasState.origin.x - canvasState.current.x
                                )}
                                height={Math.abs(
                                    canvasState.origin.y - canvasState.current.y
                                )}
                            />
                        )}
                    <CursorsPresence />
                    {pencilDraft && pencilDraft.length > 0 && (
                        <Path
                            points={pencilDraft}
                            fill={colorToCss(lastUsedColor)}
                            x={0}
                            y={0}
                        />
                    )}
                </g>
            </svg>
        </main>
    );
};


