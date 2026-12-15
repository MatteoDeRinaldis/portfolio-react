import { useEffect, useId, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { FiArrowLeft, FiArrowUpRight } from 'react-icons/fi';
import { ThemeProvider } from 'styled-components';
import profileImage from '../../../assets/img/MDR_Profile_Header.webp';
import { darkTheme } from '../../../styles/theme';
import { defaultNodes, type NeuralNode } from './nodes';
import {
  BackButton,
  Connection,
  DiagramCaption,
  Header,
  HeaderLabel,
  HeaderTitle,
  Network,
  Node,
  NodeIndex,
  NodeLabel,
  NodeZone,
  Panel,
  PanelContent,
  PanelIndex,
  PanelIntro,
  PanelLink,
  PanelTitle,
  Portrait,
  PortraitFrame,
  Prototype,
  Stage,
  Status,
  Trace,
} from './NeuralNavigation.styles';

type Props = {
  nodes?: readonly NeuralNode[];
};

export const NeuralNavigation = ({ nodes = defaultNodes }: Props) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const panelId = useId();
  const panelTitleRef = useRef<HTMLHeadingElement>(null);
  const nodeRefs = useRef(new Map<string, HTMLButtonElement>());
  const returnFocusRef = useRef<string | null>(null);
  const reduceMotion = useReducedMotion();

  const interactionId = hoveredId ?? focusedId;
  const positionedNodes = nodes.map((node, index) => {
    const fraction = (index + 1) / (nodes.length + 1);
    const baseX = 39 + 5 * Math.sin(Math.PI * fraction);
    const shift = interactionId ? (interactionId === node.id ? 4 : -1.25) : 0;
    return { ...node, index, baseX, shift, x: baseX + shift, y: fraction * 100 };
  });
  const selected = positionedNodes.find((node) => node.id === selectedId);
  const activeId = hoveredId ?? focusedId ?? selected?.id;

  useEffect(() => {
    if (returnFocusRef.current !== null) {
      nodeRefs.current.get(returnFocusRef.current)?.focus();
      returnFocusRef.current = null;
    } else if (selected && window.matchMedia(`(max-width: ${darkTheme.breakpoints.mobile})`).matches) {
      panelTitleRef.current?.focus();
    }
  }, [selectedId, selected?.id]);

  const showNetwork = () => {
    returnFocusRef.current = selectedId;
    setHoveredId(null);
    setSelectedId(null);
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <Prototype>
        <Header>
          <div>
            <HeaderLabel>Interactive portfolio / concept 01</HeaderLabel>
            <HeaderTitle>Neural navigation<span>.</span></HeaderTitle>
          </div>
          <Status><span /> System online</Status>
        </Header>

        <Stage $nodeCount={nodes.length} $showContent={Boolean(selected)}>
          <Network $showContent={Boolean(selected)} aria-label="Explore portfolio sections">
            <Trace viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {positionedNodes.map((node) => (
                <Connection
                  key={node.id}
                  x1={12}
                  y1={50}
                  y2={node.y}
                  initial={false}
                  animate={{ x2: node.x }}
                  transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
                  $active={activeId === node.id}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </Trace>

            <PortraitFrame>
              <Portrait src={profileImage} alt="Portrait of Matteo De Rinaldis" />
            </PortraitFrame>

            {positionedNodes.map((node) => (
              <NodeZone
                key={node.id}
                style={{ left: `${node.baseX - 1.25}%`, top: `${node.y}%` }}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch' && window.matchMedia('(hover: hover)').matches) {
                    setHoveredId(node.id);
                  }
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType !== 'touch') {
                    setHoveredId((current) => current === node.id ? null : current);
                  }
                }}
                onPointerDown={(event) => {
                  if (event.pointerType === 'touch') setHoveredId(null);
                }}
              >
                <Node
                  ref={(element) => {
                    if (element) nodeRefs.current.set(node.id, element);
                    else nodeRefs.current.delete(node.id);
                  }}
                  type="button"
                  style={{ left: `${node.shift + 1.25}cqw` }}
                  $active={activeId === node.id}
                  aria-pressed={selected?.id === node.id}
                  aria-controls={panelId}
                  onClick={() => setSelectedId(node.id)}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(':focus-visible')) {
                      setHoveredId(null);
                      setFocusedId(node.id);
                    }
                  }}
                  onBlur={() => setFocusedId(null)}
                >
                  <NodeIndex>{String(node.index + 1).padStart(2, '0')} /</NodeIndex>
                  <NodeLabel $active={activeId === node.id} $dimmed={Boolean(interactionId) && activeId !== node.id}>
                    <span>{node.label}</span>
                    <FiArrowUpRight aria-hidden="true" />
                  </NodeLabel>
                </Node>
              </NodeZone>
            ))}
            <DiagramCaption aria-hidden="true">
              <span>MD / PORTFOLIO</span>
              <span>SELECT A NODE TO EXPLORE</span>
            </DiagramCaption>
          </Network>

          <Panel id={panelId} hidden={!selected} aria-live="polite">
            {selected && (
              <>
                <BackButton type="button" onClick={showNetwork}>
                  <FiArrowLeft aria-hidden="true" /> Back to network
                </BackButton>
                <PanelContent key={selected.id}>
                  <PanelIndex>{String(selected.index + 1).padStart(2, '0')} / {selected.label}</PanelIndex>
                  <PanelTitle ref={panelTitleRef} tabIndex={-1}>{selected.description}</PanelTitle>
                  <PanelIntro>{selected.content}</PanelIntro>
                  {selected.route && (
                    <PanelLink href={selected.route}>
                      Explore {selected.label} <FiArrowUpRight aria-hidden="true" />
                    </PanelLink>
                  )}
                </PanelContent>
              </>
            )}
          </Panel>
        </Stage>
      </Prototype>
    </ThemeProvider>
  );
};
