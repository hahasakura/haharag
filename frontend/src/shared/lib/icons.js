// 统一线性图标入口：基于 Tabler Icons（@tabler/icons-vue）的 outline 图标，
// 包装为默认跟随文字字号（1em）的 Vue 函数组件。
// 源码保留原有图标名，样式通过 class（tabler-icon / tabler-icon-{name}）与属性透传。
import { h } from 'vue'

import TablerIconActivity from '@tabler/icons-vue/icons/IconActivity'
import TablerIconAdjustments from '@tabler/icons-vue/icons/IconAdjustments'
import TablerIconAdjustmentsHorizontal from '@tabler/icons-vue/icons/IconAdjustmentsHorizontal'
import TablerIconAlertCircle from '@tabler/icons-vue/icons/IconAlertCircle'
import TablerIconAlertTriangle from '@tabler/icons-vue/icons/IconAlertTriangle'
import TablerIconAppWindow from '@tabler/icons-vue/icons/IconAppWindow'
import TablerIconArchive from '@tabler/icons-vue/icons/IconArchive'
import TablerIconArrowBarToDown from '@tabler/icons-vue/icons/IconArrowBarToDown'
import TablerIconArrowBarToUp from '@tabler/icons-vue/icons/IconArrowBarToUp'
import TablerIconArrowLeft from '@tabler/icons-vue/icons/IconArrowLeft'
import TablerIconArrowRight from '@tabler/icons-vue/icons/IconArrowRight'
import TablerIconArrowUp from '@tabler/icons-vue/icons/IconArrowUp'
import TablerIconArrowUpRight from '@tabler/icons-vue/icons/IconArrowUpRight'
import TablerIconArrowsMaximize from '@tabler/icons-vue/icons/IconArrowsMaximize'
import TablerIconArrowsMinimize from '@tabler/icons-vue/icons/IconArrowsMinimize'
import TablerIconArrowsMoveVertical from '@tabler/icons-vue/icons/IconArrowsMoveVertical'
import TablerIconAtom from '@tabler/icons-vue/icons/IconAtom'
import TablerIconBolt from '@tabler/icons-vue/icons/IconBolt'
import TablerIconBook from '@tabler/icons-vue/icons/IconBook'
import TablerIconBooks from '@tabler/icons-vue/icons/IconBooks'
import TablerIconBox from '@tabler/icons-vue/icons/IconBox'
import TablerIconBraces from '@tabler/icons-vue/icons/IconBraces'
import TablerIconBrain from '@tabler/icons-vue/icons/IconBrain'
import TablerIconBrush from '@tabler/icons-vue/icons/IconBrush'
import TablerIconBug from '@tabler/icons-vue/icons/IconBug'
import TablerIconBuilding from '@tabler/icons-vue/icons/IconBuilding'
import TablerIconBulb from '@tabler/icons-vue/icons/IconBulb'
import TablerIconCalculator from '@tabler/icons-vue/icons/IconCalculator'
import TablerIconCalendarCheck from '@tabler/icons-vue/icons/IconCalendarCheck'
import TablerIconCalendarEvent from '@tabler/icons-vue/icons/IconCalendarEvent'
import TablerIconChartBar from '@tabler/icons-vue/icons/IconChartBar'
import TablerIconChartColumn from '@tabler/icons-vue/icons/IconChartColumn'
import TablerIconChartLine from '@tabler/icons-vue/icons/IconChartLine'
import TablerIconCheck from '@tabler/icons-vue/icons/IconCheck'
import TablerIconChevronDown from '@tabler/icons-vue/icons/IconChevronDown'
import TablerIconChevronLeft from '@tabler/icons-vue/icons/IconChevronLeft'
import TablerIconChevronRight from '@tabler/icons-vue/icons/IconChevronRight'
import TablerIconChevronUp from '@tabler/icons-vue/icons/IconChevronUp'
import TablerIconChevronsUp from '@tabler/icons-vue/icons/IconChevronsUp'
import TablerIconCircle from '@tabler/icons-vue/icons/IconCircle'
import TablerIconCircleCheck from '@tabler/icons-vue/icons/IconCircleCheck'
import TablerIconCircleDashed from '@tabler/icons-vue/icons/IconCircleDashed'
import TablerIconCirclePlay from '@tabler/icons-vue/icons/IconCirclePlay'
import TablerIconCirclePlus from '@tabler/icons-vue/icons/IconCirclePlus'
import TablerIconCircleX from '@tabler/icons-vue/icons/IconCircleX'
import TablerIconClick from '@tabler/icons-vue/icons/IconClick'
import TablerIconClipboardList from '@tabler/icons-vue/icons/IconClipboardList'
import TablerIconClock from '@tabler/icons-vue/icons/IconClock'
import TablerIconCloudUpload from '@tabler/icons-vue/icons/IconCloudUpload'
import TablerIconCode from '@tabler/icons-vue/icons/IconCode'
import TablerIconCopy from '@tabler/icons-vue/icons/IconCopy'
import TablerIconCornerDownRight from '@tabler/icons-vue/icons/IconCornerDownRight'
import TablerIconDatabase from '@tabler/icons-vue/icons/IconDatabase'
import TablerIconDatabaseBolt from '@tabler/icons-vue/icons/IconDatabaseBolt'
import TablerIconDeviceDesktop from '@tabler/icons-vue/icons/IconDeviceDesktop'
import TablerIconDeviceDesktopCheck from '@tabler/icons-vue/icons/IconDeviceDesktopCheck'
import TablerIconDeviceFloppy from '@tabler/icons-vue/icons/IconDeviceFloppy'
import TablerIconDots from '@tabler/icons-vue/icons/IconDots'
import TablerIconDotsVertical from '@tabler/icons-vue/icons/IconDotsVertical'
import TablerIconDownload from '@tabler/icons-vue/icons/IconDownload'
import TablerIconEdit from '@tabler/icons-vue/icons/IconEdit'
import TablerIconEraser from '@tabler/icons-vue/icons/IconEraser'
import TablerIconExternalLink from '@tabler/icons-vue/icons/IconExternalLink'
import TablerIconEye from '@tabler/icons-vue/icons/IconEye'
import TablerIconEyeOff from '@tabler/icons-vue/icons/IconEyeOff'
import TablerIconFile from '@tabler/icons-vue/icons/IconFile'
import TablerIconFileCheck from '@tabler/icons-vue/icons/IconFileCheck'
import TablerIconFilePencil from '@tabler/icons-vue/icons/IconFilePencil'
import TablerIconFilePlus from '@tabler/icons-vue/icons/IconFilePlus'
import TablerIconFileSearch from '@tabler/icons-vue/icons/IconFileSearch'
import TablerIconFileText from '@tabler/icons-vue/icons/IconFileText'
import TablerIconFileUpload from '@tabler/icons-vue/icons/IconFileUpload'
import TablerIconFileZip from '@tabler/icons-vue/icons/IconFileZip'
import TablerIconFilter from '@tabler/icons-vue/icons/IconFilter'
import TablerIconFlask from '@tabler/icons-vue/icons/IconFlask'
import TablerIconFold from '@tabler/icons-vue/icons/IconFold'
import TablerIconFolder from '@tabler/icons-vue/icons/IconFolder'
import TablerIconFolderArrowRight from '@tabler/icons-vue/icons/IconFolderArrowRight'
import TablerIconFolderOpen from '@tabler/icons-vue/icons/IconFolderOpen'
import TablerIconFolderPlus from '@tabler/icons-vue/icons/IconFolderPlus'
import TablerIconFolderSearch from '@tabler/icons-vue/icons/IconFolderSearch'
import TablerIconFolderUp from '@tabler/icons-vue/icons/IconFolderUp'
import TablerIconFolderX from '@tabler/icons-vue/icons/IconFolderX'
import TablerIconFolders from '@tabler/icons-vue/icons/IconFolders'
import TablerIconGauge from '@tabler/icons-vue/icons/IconGauge'
import TablerIconGitBranch from '@tabler/icons-vue/icons/IconGitBranch'
import TablerIconHandStop from '@tabler/icons-vue/icons/IconHandStop'
import TablerIconHelpCircle from '@tabler/icons-vue/icons/IconHelpCircle'
import TablerIconHistory from '@tabler/icons-vue/icons/IconHistory'
import TablerIconHourglass from '@tabler/icons-vue/icons/IconHourglass'
import TablerIconInbox from '@tabler/icons-vue/icons/IconInbox'
import TablerIconIndentDecrease from '@tabler/icons-vue/icons/IconIndentDecrease'
import TablerIconInfoCircle from '@tabler/icons-vue/icons/IconInfoCircle'
import TablerIconKey from '@tabler/icons-vue/icons/IconKey'
import TablerIconKeyboard from '@tabler/icons-vue/icons/IconKeyboard'
import TablerIconLayout from '@tabler/icons-vue/icons/IconLayout'
import TablerIconLayoutDashboard from '@tabler/icons-vue/icons/IconLayoutDashboard'
import TablerIconLayoutRows from '@tabler/icons-vue/icons/IconLayoutRows'
import TablerIconLayoutSidebar from '@tabler/icons-vue/icons/IconLayoutSidebar'
import TablerIconLayoutSidebarLeftExpand from '@tabler/icons-vue/icons/IconLayoutSidebarLeftExpand'
import TablerIconLayoutSidebarRight from '@tabler/icons-vue/icons/IconLayoutSidebarRight'
import TablerIconLetterCase from '@tabler/icons-vue/icons/IconLetterCase'
import TablerIconLink from '@tabler/icons-vue/icons/IconLink'
import TablerIconList from '@tabler/icons-vue/icons/IconList'
import TablerIconListCheck from '@tabler/icons-vue/icons/IconListCheck'
import TablerIconListTree from '@tabler/icons-vue/icons/IconListTree'
import TablerIconLoader from '@tabler/icons-vue/icons/IconLoader'
import TablerIconLoader2 from '@tabler/icons-vue/icons/IconLoader2'
import TablerIconLock from '@tabler/icons-vue/icons/IconLock'
import TablerIconLogout from '@tabler/icons-vue/icons/IconLogout'
import TablerIconMail from '@tabler/icons-vue/icons/IconMail'
import TablerIconMaximize from '@tabler/icons-vue/icons/IconMaximize'
import TablerIconMessage from '@tabler/icons-vue/icons/IconMessage'
import TablerIconMessageCircle from '@tabler/icons-vue/icons/IconMessageCircle'
import TablerIconMessageCirclePlus from '@tabler/icons-vue/icons/IconMessageCirclePlus'
import TablerIconMessageDots from '@tabler/icons-vue/icons/IconMessageDots'
import TablerIconMessageExclamation from '@tabler/icons-vue/icons/IconMessageExclamation'
import TablerIconMicroscope from '@tabler/icons-vue/icons/IconMicroscope'
import TablerIconMinus from '@tabler/icons-vue/icons/IconMinus'
import TablerIconMoon from '@tabler/icons-vue/icons/IconMoon'
import TablerIconNetwork from '@tabler/icons-vue/icons/IconNetwork'
import TablerIconPackage from '@tabler/icons-vue/icons/IconPackage'
import TablerIconPackages from '@tabler/icons-vue/icons/IconPackages'
import TablerIconPaperclip from '@tabler/icons-vue/icons/IconPaperclip'
import TablerIconPencil from '@tabler/icons-vue/icons/IconPencil'
import TablerIconPhoto from '@tabler/icons-vue/icons/IconPhoto'
import TablerIconPhotoPlus from '@tabler/icons-vue/icons/IconPhotoPlus'
import TablerIconPin from '@tabler/icons-vue/icons/IconPin'
import TablerIconPinOff from '@tabler/icons-vue/icons/IconPinOff'
import TablerIconPlayerPause from '@tabler/icons-vue/icons/IconPlayerPause'
import TablerIconPlayerPlay from '@tabler/icons-vue/icons/IconPlayerPlay'
import TablerIconPlug from '@tabler/icons-vue/icons/IconPlug'
import TablerIconPlugConnectedX from '@tabler/icons-vue/icons/IconPlugConnectedX'
import TablerIconPlus from '@tabler/icons-vue/icons/IconPlus'
import TablerIconPointer from '@tabler/icons-vue/icons/IconPointer'
import TablerIconPuzzle from '@tabler/icons-vue/icons/IconPuzzle'
import TablerIconQuote from '@tabler/icons-vue/icons/IconQuote'
import TablerIconRefresh from '@tabler/icons-vue/icons/IconRefresh'
import TablerIconRobot from '@tabler/icons-vue/icons/IconRobot'
import TablerIconRosetteDiscountCheck from '@tabler/icons-vue/icons/IconRosetteDiscountCheck'
import TablerIconRotate2 from '@tabler/icons-vue/icons/IconRotate2'
import TablerIconRotateClockwise from '@tabler/icons-vue/icons/IconRotateClockwise'
import TablerIconSchema from '@tabler/icons-vue/icons/IconSchema'
import TablerIconSearch from '@tabler/icons-vue/icons/IconSearch'
import TablerIconSelector from '@tabler/icons-vue/icons/IconSelector'
import TablerIconSend from '@tabler/icons-vue/icons/IconSend'
import TablerIconServer from '@tabler/icons-vue/icons/IconServer'
import TablerIconSettings from '@tabler/icons-vue/icons/IconSettings'
import TablerIconShieldCheck from '@tabler/icons-vue/icons/IconShieldCheck'
import TablerIconShieldExclamation from '@tabler/icons-vue/icons/IconShieldExclamation'
import TablerIconSitemap from '@tabler/icons-vue/icons/IconSitemap'
import TablerIconSparkles from '@tabler/icons-vue/icons/IconSparkles'
import TablerIconSquare from '@tabler/icons-vue/icons/IconSquare'
import TablerIconSquareCheck from '@tabler/icons-vue/icons/IconSquareCheck'
import TablerIconStackPlus from '@tabler/icons-vue/icons/IconStackPlus'
import TablerIconStar from '@tabler/icons-vue/icons/IconStar'
import TablerIconSun from '@tabler/icons-vue/icons/IconSun'
import TablerIconTable from '@tabler/icons-vue/icons/IconTable'
import TablerIconTag from '@tabler/icons-vue/icons/IconTag'
import TablerIconTags from '@tabler/icons-vue/icons/IconTags'
import TablerIconTerminal from '@tabler/icons-vue/icons/IconTerminal'
import TablerIconTerminal2 from '@tabler/icons-vue/icons/IconTerminal2'
import TablerIconTextScan2 from '@tabler/icons-vue/icons/IconTextScan2'
import TablerIconTextWrap from '@tabler/icons-vue/icons/IconTextWrap'
import TablerIconThumbDown from '@tabler/icons-vue/icons/IconThumbDown'
import TablerIconThumbUp from '@tabler/icons-vue/icons/IconThumbUp'
import TablerIconTool from '@tabler/icons-vue/icons/IconTool'
import TablerIconTrash from '@tabler/icons-vue/icons/IconTrash'
import TablerIconTrendingDown from '@tabler/icons-vue/icons/IconTrendingDown'
import TablerIconTrendingUp from '@tabler/icons-vue/icons/IconTrendingUp'
import TablerIconUpload from '@tabler/icons-vue/icons/IconUpload'
import TablerIconUser from '@tabler/icons-vue/icons/IconUser'
import TablerIconUserCircle from '@tabler/icons-vue/icons/IconUserCircle'
import TablerIconUserPlus from '@tabler/icons-vue/icons/IconUserPlus'
import TablerIconUserShield from '@tabler/icons-vue/icons/IconUserShield'
import TablerIconUserStar from '@tabler/icons-vue/icons/IconUserStar'
import TablerIconUsers from '@tabler/icons-vue/icons/IconUsers'
import TablerIconVideo from '@tabler/icons-vue/icons/IconVideo'
import TablerIconWand from '@tabler/icons-vue/icons/IconWand'
import TablerIconWaveform from '@tabler/icons-vue/icons/IconWaveform'
import TablerIconWorld from '@tabler/icons-vue/icons/IconWorld'
import TablerIconX from '@tabler/icons-vue/icons/IconX'
import TablerIconZoomIn from '@tabler/icons-vue/icons/IconZoomIn'
import TablerIconZoomOut from '@tabler/icons-vue/icons/IconZoomOut'

// 保留 Tabler 组件的全部 props（size、stroke、strokeWidth、color、title 等）与 class/style 透传；
// 线性图标统一笔画，保留调用处指定的尺寸和线宽。
const wrap = (Icon) => {
  const Wrapped = (props, { slots }) =>
    h(Icon, { stroke: 1.75, ...props, size: props.size ?? '1em' }, slots)
  Wrapped.displayName = Icon.displayName
  Wrapped.inheritAttrs = false
  return Wrapped
}

export const Activity = wrap(TablerIconActivity)
export const Settings2 = wrap(TablerIconAdjustments)
export const SlidersHorizontal = wrap(TablerIconAdjustmentsHorizontal)
export const AlertCircle = wrap(TablerIconAlertCircle)
export const CircleAlert = AlertCircle
export const AlertTriangle = wrap(TablerIconAlertTriangle)
export const TriangleAlert = AlertTriangle
export const TriangleAlertIcon = AlertTriangle
export const AppWindow = wrap(TablerIconAppWindow)
export const Archive = wrap(TablerIconArchive)
export const ArrowDownToLine = wrap(TablerIconArrowBarToDown)
export const ArrowUpFromLine = wrap(TablerIconArrowBarToUp)
export const ArrowLeft = wrap(TablerIconArrowLeft)
export const ArrowRight = wrap(TablerIconArrowRight)
export const ArrowUp = wrap(TablerIconArrowUp)
export const ArrowUpRight = wrap(TablerIconArrowUpRight)
export const Maximize2 = wrap(TablerIconArrowsMaximize)
export const Minimize2 = wrap(TablerIconArrowsMinimize)
export const UnfoldVertical = wrap(TablerIconArrowsMoveVertical)
export const Atom = wrap(TablerIconAtom)
export const Zap = wrap(TablerIconBolt)
export const BookOpen = wrap(TablerIconBook)
export const BookOpenText = BookOpen
export const LibraryBig = wrap(TablerIconBooks)
export const Box = wrap(TablerIconBox)
export const Braces = wrap(TablerIconBraces)
export const Brain = wrap(TablerIconBrain)
export const Paintbrush = wrap(TablerIconBrush)
export const Bug = wrap(TablerIconBug)
export const Building2 = wrap(TablerIconBuilding)
export const Lightbulb = wrap(TablerIconBulb)
export const Calculator = wrap(TablerIconCalculator)
export const CalendarCheck = wrap(TablerIconCalendarCheck)
export const CalendarDays = wrap(TablerIconCalendarEvent)
export const BarChart3 = wrap(TablerIconChartBar)
export const ChartColumn = wrap(TablerIconChartColumn)
export const ChartNoAxesCombined = wrap(TablerIconChartLine)
export const Check = wrap(TablerIconCheck)
export const ChevronDown = wrap(TablerIconChevronDown)
export const ChevronLeft = wrap(TablerIconChevronLeft)
export const ChevronRight = wrap(TablerIconChevronRight)
export const ChevronUp = wrap(TablerIconChevronUp)
export const ChevronsDownUp = wrap(TablerIconChevronsUp)
export const Circle = wrap(TablerIconCircle)
export const CircleIcon = Circle
export const CheckCircle = wrap(TablerIconCircleCheck)
export const CheckCircle2 = CheckCircle
export const CircleCheck = CheckCircle
export const CircleCheckIcon = CheckCircle
export const CircleDashed = wrap(TablerIconCircleDashed)
export const CirclePlay = wrap(TablerIconCirclePlay)
export const CirclePlus = wrap(TablerIconCirclePlus)
export const CircleX = wrap(TablerIconCircleX)
export const OctagonXIcon = CircleX
export const XCircle = CircleX
export const MousePointerClick = wrap(TablerIconClick)
export const ClipboardList = wrap(TablerIconClipboardList)
export const Clock = wrap(TablerIconClock)
export const UploadCloud = wrap(TablerIconCloudUpload)
export const Code2 = wrap(TablerIconCode)
export const Copy = wrap(TablerIconCopy)
export const CornerDownRight = wrap(TablerIconCornerDownRight)
export const Database = wrap(TablerIconDatabase)
export const DatabaseZap = wrap(TablerIconDatabaseBolt)
export const Computer = wrap(TablerIconDeviceDesktop)
export const Monitor = Computer
export const MonitorCheck = wrap(TablerIconDeviceDesktopCheck)
export const Save = wrap(TablerIconDeviceFloppy)
export const Ellipsis = wrap(TablerIconDots)
export const MoreHorizontal = Ellipsis
export const MoreVertical = wrap(TablerIconDotsVertical)
export const Download = wrap(TablerIconDownload)
export const Edit3 = wrap(TablerIconEdit)
export const Eraser = wrap(TablerIconEraser)
export const ExternalLink = wrap(TablerIconExternalLink)
export const Eye = wrap(TablerIconEye)
export const EyeOff = wrap(TablerIconEyeOff)
export const File = wrap(TablerIconFile)
export const FileCheck = wrap(TablerIconFileCheck)
export const FileEdit = wrap(TablerIconFilePencil)
export const FilePen = FileEdit
export const FilePlus = wrap(TablerIconFilePlus)
export const FileSearch = wrap(TablerIconFileSearch)
export const FileText = wrap(TablerIconFileText)
export const FileUp = wrap(TablerIconFileUpload)
export const FileArchive = wrap(TablerIconFileZip)
export const Filter = wrap(TablerIconFilter)
export const ListFilter = Filter
export const FlaskConical = wrap(TablerIconFlask)
export const FoldVertical = wrap(TablerIconFold)
export const Folder = wrap(TablerIconFolder)
export const FolderClosed = Folder
export const FolderOutput = wrap(TablerIconFolderArrowRight)
export const FolderOpen = wrap(TablerIconFolderOpen)
export const FolderPlus = wrap(TablerIconFolderPlus)
export const FolderSearch = wrap(TablerIconFolderSearch)
export const FolderUp = wrap(TablerIconFolderUp)
export const FolderX = wrap(TablerIconFolderX)
export const Folders = wrap(TablerIconFolders)
export const Gauge = wrap(TablerIconGauge)
export const GitBranch = wrap(TablerIconGitBranch)
export const Hand = wrap(TablerIconHandStop)
export const CircleHelp = wrap(TablerIconHelpCircle)
export const HelpCircle = CircleHelp
export const History = wrap(TablerIconHistory)
export const Hourglass = wrap(TablerIconHourglass)
export const Inbox = wrap(TablerIconInbox)
export const ListCollapse = wrap(TablerIconIndentDecrease)
export const Info = wrap(TablerIconInfoCircle)
export const InfoIcon = Info
export const Key = wrap(TablerIconKey)
export const KeyRound = Key
export const Keyboard = wrap(TablerIconKeyboard)
export const PanelsTopLeft = wrap(TablerIconLayout)
export const LayoutDashboard = wrap(TablerIconLayoutDashboard)
export const Rows3 = wrap(TablerIconLayoutRows)
export const PanelLeft = wrap(TablerIconLayoutSidebar)
export const PanelLeftOpen = wrap(TablerIconLayoutSidebarLeftExpand)
export const PanelRight = wrap(TablerIconLayoutSidebarRight)
export const TextInitial = wrap(TablerIconLetterCase)
export const Link = wrap(TablerIconLink)
export const List = wrap(TablerIconList)
export const ListChecks = wrap(TablerIconListCheck)
export const FolderTree = wrap(TablerIconListTree)
export const Loader = wrap(TablerIconLoader)
export const Loader2 = wrap(TablerIconLoader2)
export const Loader2Icon = Loader2
export const LoaderCircle = Loader2
export const Lock = wrap(TablerIconLock)
export const LogOut = wrap(TablerIconLogout)
export const Mail = wrap(TablerIconMail)
export const Maximize = wrap(TablerIconMaximize)
export const MessageSquare = wrap(TablerIconMessage)
export const MessageCircle = wrap(TablerIconMessageCircle)
export const MessageCirclePlus = wrap(TablerIconMessageCirclePlus)
export const MessageSquareMore = wrap(TablerIconMessageDots)
export const MessageSquareWarning = wrap(TablerIconMessageExclamation)
export const Microscope = wrap(TablerIconMicroscope)
export const Minus = wrap(TablerIconMinus)
export const Moon = wrap(TablerIconMoon)
export const EthernetPort = wrap(TablerIconNetwork)
export const PackageOpen = wrap(TablerIconPackage)
export const Boxes = wrap(TablerIconPackages)
export const Paperclip = wrap(TablerIconPaperclip)
export const Pencil = wrap(TablerIconPencil)
export const PencilLine = Pencil
export const SquarePen = Pencil
export const Image = wrap(TablerIconPhoto)
export const ImagePlus = wrap(TablerIconPhotoPlus)
export const Pin = wrap(TablerIconPin)
export const PinOff = wrap(TablerIconPinOff)
export const Pause = wrap(TablerIconPlayerPause)
export const Play = wrap(TablerIconPlayerPlay)
export const Plug = wrap(TablerIconPlug)
export const Unplug = wrap(TablerIconPlugConnectedX)
export const Plus = wrap(TablerIconPlus)
export const MousePointer2 = wrap(TablerIconPointer)
export const Puzzle = wrap(TablerIconPuzzle)
export const Quote = wrap(TablerIconQuote)
export const ListRestart = wrap(TablerIconRefresh)
export const RefreshCw = ListRestart
export const Bot = wrap(TablerIconRobot)
export const BadgeCheck = wrap(TablerIconRosetteDiscountCheck)
export const RotateCcw = wrap(TablerIconRotate2)
export const RotateCw = wrap(TablerIconRotateClockwise)
export const Workflow = wrap(TablerIconSchema)
export const Search = wrap(TablerIconSearch)
export const ChevronsUpDown = wrap(TablerIconSelector)
export const Send = wrap(TablerIconSend)
export const HardDrive = wrap(TablerIconServer)
export const Server = HardDrive
export const Settings = wrap(TablerIconSettings)
export const ShieldCheck = wrap(TablerIconShieldCheck)
export const ShieldAlert = wrap(TablerIconShieldExclamation)
export const Network = wrap(TablerIconSitemap)
export const Sparkles = wrap(TablerIconSparkles)
export const Square = wrap(TablerIconSquare)
export const CheckSquare = wrap(TablerIconSquareCheck)
export const LayersPlus = wrap(TablerIconStackPlus)
export const Star = wrap(TablerIconStar)
export const Sun = wrap(TablerIconSun)
export const Sheet = wrap(TablerIconTable)
export const Tag = wrap(TablerIconTag)
export const Tags = wrap(TablerIconTags)
export const Terminal = wrap(TablerIconTerminal)
export const SquareTerminal = wrap(TablerIconTerminal2)
export const ScanText = wrap(TablerIconTextScan2)
export const WrapText = wrap(TablerIconTextWrap)
export const ThumbsDown = wrap(TablerIconThumbDown)
export const ThumbsUp = wrap(TablerIconThumbUp)
export const Wrench = wrap(TablerIconTool)
export const Trash2 = wrap(TablerIconTrash)
export const TrendingDown = wrap(TablerIconTrendingDown)
export const TrendingUp = wrap(TablerIconTrendingUp)
export const Upload = wrap(TablerIconUpload)
export const User = wrap(TablerIconUser)
export const CircleUser = wrap(TablerIconUserCircle)
export const UserPlus = wrap(TablerIconUserPlus)
export const UserLock = wrap(TablerIconUserShield)
export const UserStar = wrap(TablerIconUserStar)
export const Users = wrap(TablerIconUsers)
export const Video = wrap(TablerIconVideo)
export const WandSparkles = wrap(TablerIconWand)
export const AudioLines = wrap(TablerIconWaveform)
export const Globe = wrap(TablerIconWorld)
export const X = wrap(TablerIconX)
export const XIcon = X
export const ZoomIn = wrap(TablerIconZoomIn)
export const ZoomOut = wrap(TablerIconZoomOut)
