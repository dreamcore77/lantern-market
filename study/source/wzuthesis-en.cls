% English course adaptation of the Wenzhou University template, wzuthesis.cls
% by ShevonKwan, 49ebbdf (2024-05-09). Retains the metadata interface, cover,
% chapter and preliminary matter sequence, page dimensions and running style.
% This class uses XeTeX's native font, PDF and picture primitives.
\ifdefined\Woffline\else
  \NeedsTeXFormat{LaTeX2e}
  \ProvidesClass{wzuthesis-en}[2026/12/23 Wenzhou University course project]
  \LoadClass[a4paper,12pt,twoside,openany]{book}
  \RequirePackage{fontspec}
  \IfFontExistsTF{Times New Roman}
    {\def\Wreg{Times New Roman}\def\Wbold{Times New Roman/B}\def\Wital{Times New Roman/I}}
    {\def\Wreg{TeX Gyre Termes}\def\Wbold{TeX Gyre Termes/B}\def\Wital{TeX Gyre Termes/I}}
  \IfFontExistsTF{Consolas}{\def\Wmono{Consolas}}{\def\Wmono{Latin Modern Mono}}
  \newbox\Wbody \newbox\Wmeasure \newcount\Wserial \newcount\Wmain
  \let\Wshipout\shipout
  \def\Wboot{\pagestyle{empty}}
\fi
\font\Wtext="\Wreg" at 12pt
\font\Wemph="\Wital" at 12pt
\font\Wboldtext="\Wbold" at 12pt
\font\Wcaption="\Wreg" at 10.5pt
\font\Wcapbold="\Wbold" at 10.5pt
\font\Wcode="\Wmono" at 10pt
\font\Wsecondary="\Wreg" at 11pt
\font\Wsecondarybf="\Wbold" at 11pt
\font\Wref="\Wreg" at 11.5pt
\font\Wrefbf="\Wbold" at 11.5pt
\font\Wheading="\Wbold" at 18pt
\font\Wlarge="\Wbold" at 20pt
\font\Wsubtitle="\Wreg" at 14pt
\font\Wsub="\Wbold" at 14.5pt
\font\Wcoverfont="\Wbold" at 16pt
\font\Wlabel="\Wreg" at 13pt
\font\Wtabfont="\Wreg" at 10.7pt
\font\Wtabbold="\Wbold" at 10.7pt
\font\Wsmallheader="\Wreg" at 10pt
\def\ctitle#1{\def\Wtitle{#1}}
\def\cauthor#1{\def\Wauthor{#1}}
\def\cmentor#1{\def\Winstructor{#1}}
\def\ccdate#1{\def\Wdate{#1}}
\def\cyear#1{\def\Wyear{#1}}
\def\cmajor#1{\def\Wmajor{#1}}
\def\cschool#1{\def\Wcollege{#1}}
\def\studentid#1{\def\Wstudent{#1}}
\def\course#1{\def\Wcourse{#1}}
\def\ekeywords#1{\def\Wkeywords{#1}}
\long\def\Wcenter#1{\hbox to\hsize{\hfil#1\hfil}}
\def\Wright#1{\hbox to\hsize{\hfil#1}}
\def\Wwidth{160mm}
\def\Wheight{247mm}
\def\Wdocument{%
  \Wboot
  \ifdefined\XeTeXgenerateactualtext\XeTeXgenerateactualtext=0\relax\fi
  \Wserial=0 \Wmain=0
  \hoffset=25mm \advance\hoffset by -1in
  \voffset=12mm \advance\voffset by -1in
  \hsize=\Wwidth \vsize=\Wheight
  \parfillskip=0pt plus 1fil \rightskip=0pt \leftskip=0pt
  \parindent=0pt \parskip=0pt \spaceskip=0pt \xspaceskip=0pt
  \linepenalty=25 \adjdemerits=10000 \hbadness=1500 \pretolerance=1900 \tolerance=4000 \emergencystretch=18pt
  \lineskiplimit=0pt \lineskip=1pt \hfuzz=.05pt \vfuzz=.05pt
  \def\Wheader{}\def\Wfolio{}\def\Wchapname{}}
\def\Wline#1{\nointerlineskip\hrule height #1\relax}
\def\nointerlineskip{\prevdepth=-1000pt}
\def\Wpagebegin{%
  \global\advance\Wserial by1
  \setbox\Wbody=\vbox\bgroup \hsize=\Wwidth \parindent=0pt
  \Wtext \baselineskip=19pt \lineskip=1pt \parskip=0pt \nointerlineskip}
\def\Wpageend{%
  \par\egroup
  \dimen0=\ht\Wbody \advance\dimen0 by \dp\Wbody
  \message{WZUPAGE \the\Wserial\space\the\dimen0.}%
  \ifdim\dimen0>\Wheight\message{WZUOVERFLOW \the\Wserial.}\fi
  \Wshipout\vbox{%
    \special{papersize=210mm,297mm}%
    \ifnum\Wserial=1
      \special{pdf:docinfo << /Title (Lantern Market - The Book of Memories) /Author (\Wauthor) /Subject (AI Programming and Practice - Wenzhou University) /Keywords (Game AI, JavaFX, breadth-first search, finite-state machines) >>}%
      \special{pdf:put @catalog << /PageLabels << /Nums [0 << /P (Cover) >> 1 << /P (Declaration) >> 2 << /S /r >> 7 << /S /D >>] >> >>}%
    \fi
    \vbox to 13mm{\ifnum\Wmain>0
      \vskip2mm \Wcenter{\Wsmallheader\ifodd\Wmain\Wchapname\else Wenzhou University\hskip1.5em\Wcourse\fi}%
      \vskip3.5pt\Wline{.9pt}\fi\vfil}%
    \nointerlineskip\vbox to\Wheight{\unvbox\Wbody\vfil}%
    \nointerlineskip\vbox to 13mm{\vfil\Wcenter{\Wcaption\Wfolio}\vskip1mm}%
  }}
\def\ReportPage#1{\advance\Wmain by1 \edef\Wfolio{\the\Wmain}\def\Wchapname{#1}\Wpagebegin}
\def\EndReportPage{\Wpageend}
\def\Wprepage#1{\def\Wfolio{#1}\Wpagebegin}
\def\Wtarget#1{\special{pdf:dest (#1) [@thispage /Fit]}}
\def\Woutline#1#2#3{\special{pdf:out #1 << /Title (#2) /Dest (#3) >>}}
\def\Wbeginlink#1{\special{pdf:bann << /Type /Annot /Subtype /Link /Border [0 0 0] /Dest (#1) >>}}
\def\Wendlink{\special{pdf:eann}}
\def\Wlink#1#2{\Wbeginlink{#1}#2\Wendlink}
\def\WN#1{\char#1\relax}
\def\Wspace{\hskip .55em\relax}
\def\Wgap#1{\par\vskip#1\relax\nointerlineskip}

% Emit real space glyphs so copy and search do not depend on inferred word breaks.
\def\Wempty{}
\def\Wwords#1{\Wword#1 \Wstop}
\def\Wword#1 #2\Wstop{#1\def\Wtail{#2}%
  \ifx\Wtail\Wempty\else
    \char32\relax\hskip0pt plus\fontdimen3\font minus\fontdimen4\font\relax
    \Wword#2\Wstop
  \fi}
\def\Wdetailfigure#1#2#3#4{%
  \Wgap{7pt}\Wcenter{\XeTeXpicfile "images/#1.png" width #2cm}%
  \Wgap{5pt}\Wcenter{\XeTeXpdffile "images/#1Detail.pdf" width 14.5cm}%
  \Wgap{5pt}\Wlegend{#3}{#4}\Wgap{5pt}}
\def\Wpanelview#1#2#3#4{%
  \Wgap{7pt}\Wcenter{\XeTeXpicfile "images/#1.png" width #2cm}%
  \Wgap{5pt}\Wcenter{\XeTeXpdffile "images/#1Panels.pdf" width 14.5cm}%
  \Wgap{5pt}\Wlegend{#3}{#4}\Wgap{5pt}}
\def\Wpara#1{\Wgap{5pt}{\Wtext\baselineskip=18.9pt\parindent=24pt\relax\Wwords{#1}\par}}
\def\Wnote#1{\Wgap{6pt}{\Wsecondary\baselineskip=16pt\noindent\Wwords{#1}\par}}
\def\Wheadingline#1{\Wcenter{\Wheading#1}\Wgap{10pt}}
\def\Wtitlemark{\hskip10pt }
\def\Wchapter#1#2{\Wtarget{#1}{\def\Wtitlemark{ }\Woutline{1}{#2}{#1}}\Wheadingline{#2}}
\def\Wsection#1#2#3{%
  \Wgap{9pt}\Wtarget{#1}\Woutline{2}{#3}{#1}%
  \hbox{\Wsub#2}\Wgap{4pt}}
\def\Wsubhead#1{\Wgap{8pt}\hbox{\Wboldtext#1}\Wgap{2pt}}
\def\Wcoverrow#1#2{\Wgap{21pt}\Wcenter{%
  \hbox to 43mm{\raise6pt\hbox{\Wlabel#1}\hfil}%
  \vbox{\hsize=110mm \Wsub\baselineskip=17pt \leftskip=0pt plus1fil \rightskip=0pt plus1fil \parfillskip=0pt \noindent#2\par\vskip3pt\Wline{.6pt}}}}
\def\makeUndergraduateCover{%
  \Wprepage{}\Wtarget{cover}\Woutline{1}{Cover}{cover}
  \Wcenter{\XeTeXpicfile "title.png" height 6.75cm}%
  \Wgap{14pt}\Wcenter{\Wheading International Student Undergraduate}%
  \Wgap{5pt}\Wcenter{\Wlarge Course Project Report}%
  \Wgap{7pt}\Wcenter{\Wcoverfont\Wcourse}%
  \Wgap{4pt}\Wcenter{\Wsubtitle(\Wyear\ cohort)}%
  \Wgap{24pt}%
  \Wcoverrow{Title}{\Wtitle}\Wcoverrow{College}{\Wcollege}\Wcoverrow{Major}{\Wmajor}%
  \Wcoverrow{Author}{\Wauthor}\Wcoverrow{Student ID}{\Wstudent}%
  \Wcoverrow{Instructor}{\Winstructor}\Wcoverrow{Date of completion}{\Wdate}%
  \Wpageend}
\def\Wdeclaration#1#2{\Wgap{13pt}{\baselineskip=21pt\leftskip=21pt\noindent\hbox to0pt{\hskip-21pt#1.\hss}\Wwords{#2}\par}}
\def\Wblank#1{\hbox to#1{\leaders\hrule height.5pt\hfill}}
\def\makedisclaim{%
  \Wprepage{}\Wtarget{pledge}\Woutline{1}{Academic Integrity Declaration}{pledge}%
  \Wgap{15pt}\Wcenter{\Wsub\Wcollege}\Wgap{7pt}%
  \Wcenter{\Wheading Academic Integrity Declaration}\Wgap{27pt}
  \Wdeclaration{1}{I take responsibility for the work submitted for AI Programming and Practice and for checking that it follows the course requirements.}
  \Wdeclaration{2}{I acknowledge the sources of the algorithms, software libraries and other material used in this project. The references identify the project files and technical documentation.}
  \Wdeclaration{3}{I have described the use of AI assistance in this project. I take responsibility for reviewing the explanations, test results and figures before signing.}
  \Wdeclaration{4}{I will respect the intellectual property rights of others and report the outcomes of the experiments accurately.}
  \Wgap{92pt}\Wright{Student signature\hskip12pt\Wblank{68mm}}
  \Wgap{28pt}\Wright{Class\hskip10pt\Wblank{41mm}\hskip22pt Student ID\hskip10pt\Wstudent}
  \Wgap{28pt}\Wright{Date\hskip12pt\Wblank{68mm}}
  \Wpageend}
\def\Wtoc#1#2#3#4{\nointerlineskip
  \vbox to 21.3pt{\vfil\hbox to\hsize{\ifnum#1=1 \Wboldtext\else \Wref\hskip 19pt\fi
  \Wlink{#2}{#3}\hskip7pt\leaders\hbox to 5pt{\hfil\Wcaption.\hfil}\hfill\hskip6pt\Wlink{#2}{#4}}\vskip3pt}}
\def\Wlegend#1#2{\setbox\Wmeasure=\hbox{\Wcapbold #1\hskip7pt\Wcaption #2}%
  \ifdim\wd\Wmeasure>\hsize
    {\Wcaption\baselineskip=13pt\leftskip=4mm plus1fil\rightskip=4mm plus1fil\parfillskip=0pt
    \noindent{\Wcapbold #1}\hskip7pt#2\par}
  \else\Wcenter{\box\Wmeasure}\fi}
\def\GameFigure#1#2#3#4{%
  \Wgap{7pt}\Wcenter{\XeTeXpicfile "images/#1.png" width #2cm}%
  \Wgap{5pt}\Wlegend{#3}{#4}\Wgap{5pt}}
\def\RouteFigure#1#2#3#4{%
  \Wgap{7pt}\Wcenter{\XeTeXpdffile "images/#1.pdf" width #2cm}%
  \Wgap{5pt}\Wlegend{#3}{#4}\Wgap{5pt}}
\def\Wtable#1#2#3{\Wgap{10pt}\Wlegend{#1}{#2}\Wgap{5pt}\Wline{.95pt}\def\Wpad{#3pt}}
\def\Wrow#1{\nointerlineskip\hbox to\hsize{#1\hss}}
\def\Wcell#1#2#3#4{%
  \vtop{\hsize=#1cm\advance\hsize by-8pt \ifnum#2=1\Wtabbold\else\Wtabfont\fi
    \baselineskip=14pt\parindent=0pt\parskip=0pt
    \ifnum#3=1\leftskip=0pt plus1fil\rightskip=0pt\else\rightskip=0pt plus1fil\fi
    \parfillskip=0pt \vskip\Wpad\noindent\vrule width0pt height9.1pt depth2.4pt#4\vrule width0pt height0pt depth2.5pt\par\vskip\Wpad}}
\def\Cell#1#2#3#4{\kern4pt\Wcell{#1}{#2}{#3}{#4}\kern4pt}
\def\Wmid{\Wline{.5pt}}
\def\Wendtable{\Wline{.95pt}\Wgap{4pt}}
\def\Wlisting{\Wgap{7pt}\begingroup\Wcode}
\def\Wsource#1#2{\nointerlineskip\hbox{\hskip12pt\hskip #1em\vrule width0pt height10pt depth3pt#2}}
\def\Wendlisting{\endgroup\Wgap{5pt}}
\def\Wreference#1#2{\Wgap{8.5pt}{\Wref\baselineskip=15.5pt\leftskip=25pt\rightskip=0pt plus1fil\noindent\hbox to0pt{\hskip-25pt[#1]\hss}\Wwords{#2}\par}}
\def\Wurl#1#2{\special{pdf:bann << /Type /Annot /Subtype /Link /Border [0 0 0] /A << /S /URI /URI (#1) >> >>}\special{color push rgb 0.06 0.24 0.38}#2\special{color pop}\special{pdf:eann}}
